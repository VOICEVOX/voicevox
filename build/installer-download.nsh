; エンジンを同梱しない Windows インストーラー用の NSIS スクリプト
!define VOICEVOX_DOWNLOAD_INSTALLER
!ifndef BUILD_UNINSTALLER
AutoCloseWindow true
!endif

!include "${__FILEDIR__}\installer.nsh"

!ifndef BUILD_UNINSTALLER
!include "UAC.nsh"
!include "WinMessages.nsh"

Var engineListPath
Var engineList
Var engineHint
Var engineTarget
Var engineProcess
Var engineProgress
Var engineStatus

; 本体の展開後、インストール進捗画面のまま配信情報を取得する。
!macro customInstall
  ${IfNot} ${Silent}
    DetailPrint "エンジンの情報を読み込み中です。"
    fetchEngineListRetry:
    StrCpy $0 "$appExe"
    ${If} ${UAC_IsInnerInstance}
      !insertmacro UAC_AsUser_Call Function fetchEngineList ${UAC_SYNCREGISTERS}
    ${Else}
      Call fetchEngineList
    ${EndIf}
    ${If} $1 == "error"
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "エンジンの情報を取得できませんでした。$\r$\n$3$\r$\n再試行しますか？" IDRETRY fetchEngineListRetry
      StrCpy $1 ""
    ${EndIf}
    StrCpy $engineListPath $1
    ClearErrors
  ${EndIf}
!macroend

; !include 時点ではプラグインが未登録の場合があるため、関数もマクロ内で定義する。
!macro customFinishPage
Page custom enginePageShow
Page custom engineProgressShow

!ifndef HIDE_RUN_AFTER_FINISH
Function StartApp
  ${If} ${isUpdated}
    StrCpy $1 "--updated"
  ${Else}
    StrCpy $1 ""
  ${EndIf}
  ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" "$1"
FunctionEnd
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION "StartApp"
!endif
!define MUI_PAGE_CUSTOMFUNCTION_SHOW disableBack
!insertmacro MUI_PAGE_FINISH

; 本体のインストール後は前のページに戻れないようにする。
Function disableBack
  Push $0
  GetDlgItem $0 $HWNDPARENT 3
  EnableWindow $0 0
  Pop $0
FunctionEnd

Function disableBackAndCancel
  Call disableBack
  GetDlgItem $0 $HWNDPARENT 2
  EnableWindow $0 0
  ; システムメニューの「閉じる」も無効化する（SC_CLOSE, MF_GRAYED）。
  System::Call 'user32::GetSystemMenu(p $HWNDPARENT, i 0) p.r0'
  System::Call 'user32::EnableMenuItem(p r0, i 0xF060, i 1)'
FunctionEnd

; 全ユーザー向けのインストールでも、エンジンは昇格前のユーザーに導入する。
Function fetchEngineList
  InitPluginsDir
  ${StdUtils.ExecShellWaitEx} $1 $2 "$0" "open" '--nsis-fetch-engine-infos --nsis-list-path "$PLUGINSDIR\engines.ini"'
  ${If} $1 == "ok"
    ${StdUtils.WaitForProcEx} $1 $2
    ${If} $1 == 0
      StrCpy $1 "$PLUGINSDIR\engines.ini"
      Return
    ${EndIf}
    StrCpy $3 "VOICEVOX の終了コード: $1"
  ${Else}
    StrCpy $3 "VOICEVOX の起動結果: $1 ($2)"
  ${EndIf}
  StrCpy $1 "error"
FunctionEnd

Function enginePageShow
  ; 導入済み・取得失敗時は選択画面をスキップする。
  ReadINIStr $1 "$engineListPath" engines showInstallPage
  ${If} $1 != "1"
    ClearErrors
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "音声合成エンジンの選択" "インストールするエンジンを選択してください。"
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == "error"
    Abort
  ${EndIf}
  ${NSD_CreateLabel} 0 0 100% 12u "VOICEVOXエディタを使用するには、音声合成エンジンのインストールが必要です。"
  Pop $0
  ${NSD_CreateDropList} 0 16u 100% 100u ""
  Pop $engineList
  ClearErrors
  StrCpy $2 0
  ${Do}
    ReadINIStr $3 "$engineListPath" $2 label
    ${IfThen} ${Errors} ${|} ${ExitDo} ${|}
    SendMessage $engineList ${CB_ADDSTRING} 0 "STR:$3"
    IntOp $2 $2 + 1
  ${Loop}
  ClearErrors
  SendMessage $engineList ${CB_ADDSTRING} 0 "STR:エンジンのインストールをスキップ"
  ReadINIStr $1 "$engineListPath" engines default
  SendMessage $engineList ${CB_SETCURSEL} $1 0
  ${NSD_CreateLabel} 0 38u 100% 70u ""
  Pop $engineHint
  ${NSD_CreateLabel} 0 115u 100% 24u "「エンジン」→「エンジンの管理」あるいは「デフォルトエンジンの管理」からもダウンロードできます。"
  Pop $0
  ${NSD_OnChange} $engineList selectEngine
  Push $engineList
  Call selectEngine
  Call disableBackAndCancel
  ${NSD_SetFocus} $engineList
  nsDialogs::Show
FunctionEnd

Function selectEngine
  Pop $0
  SendMessage $engineList ${CB_GETCURSEL} 0 0 $1
  ReadINIStr $engineTarget "$engineListPath" $1 target
  ${If} $engineTarget == ""
    StrCpy $2 "アプリ起動時にエンジンを選択・導入します。"
    ClearErrors
  ${Else}
    ReadINIStr $2 "$engineListPath" $1 hint
  ${EndIf}
  ${NSD_SetText} $engineHint $2
FunctionEnd

Function engineProgressShow
  ${If} $engineTarget == ""
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "音声合成エンジンのインストール" "しばらくお待ちください。"
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == "error"
    Abort
  ${EndIf}
  ${NSD_CreateLabel} 0 0 100% 14u "音声合成エンジンを準備しています..."
  Pop $engineStatus
  ${NSD_CreateProgressBar} 0 18u 100% 12u ""
  Pop $engineProgress
  StrCpy $engineProcess ""
  Call disableBackAndCancel
  GetDlgItem $0 $HWNDPARENT 1
  EnableWindow $0 0
  ${NSD_CreateTimer} updateEngineProgress 250
  nsDialogs::Show
FunctionEnd

Function updateEngineProgress
  ${If} $engineProcess != ""
    StrCpy $2 $engineProcess
    ${If} ${UAC_IsInnerInstance}
      !insertmacro UAC_AsUser_Call Function pollEngineInstall ${UAC_SYNCREGISTERS}
    ${Else}
      Call pollEngineInstall
    ${EndIf}
    StrCmp $1 "running" showProgress
    ${NSD_KillTimer} updateEngineProgress
    StrCmp $1 "0" advancePage
    StrCpy $3 "VOICEVOX の終了コード: $1"
    Goto promptRetry
  ${EndIf}

  ${NSD_KillTimer} updateEngineProgress
  retryInstall:
  StrCpy $0 "$appExe"
  StrCpy $7 $engineTarget
  ${If} ${UAC_IsInnerInstance}
    !insertmacro UAC_AsUser_Call Function startEngineInstall ${UAC_SYNCREGISTERS}
  ${Else}
    Call startEngineInstall
  ${EndIf}
  ${If} $1 == "ok"
    StrCpy $engineProcess $2
    ${NSD_CreateTimer} updateEngineProgress 250
    Return
  ${EndIf}
  StrCpy $3 "VOICEVOX の起動結果: $1 ($2)"

  promptRetry:
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "音声合成エンジンのインストールに失敗しました。$\r$\n$3$\r$\n再試行しますか？「キャンセル」でエンジンのインストールをスキップします。" IDCANCEL advancePage
  ${NSD_SetText} $engineStatus "音声合成エンジンを準備しています..."
  SendMessage $engineProgress ${PBM_SETPOS} 0 0
  Goto retryInstall

  advancePage:
  GetDlgItem $0 $HWNDPARENT 1
  EnableWindow $0 1
  SendMessage $HWNDPARENT ${WM_COMMAND} 1 $0
  Return

  showProgress:
  StrCpy $4 $3 1
  StrCpy $5 $3 "" 1
  ${If} $4 == "D"
    ${NSD_SetText} $engineStatus "音声合成エンジンをダウンロードしています... $5%"
  ${ElseIf} $4 == "I"
    ${NSD_SetText} $engineStatus "音声合成エンジンをインストールしています... $5%"
  ${Else}
    Return
  ${EndIf}
  SendMessage $engineProgress ${PBM_SETPOS} $5 0
FunctionEnd

; プロセスハンドルと $PLUGINSDIR は起動した側のプロセスでのみ使う。
Function startEngineInstall
  InitPluginsDir
  Delete "$PLUGINSDIR\engine-status"
  ClearErrors
  ${StdUtils.ExecShellWaitEx} $1 $2 "$0" "open" '--nsis-install-engine --target $7 --nsis-status-path "$PLUGINSDIR\engine-status"'
FunctionEnd

Function pollEngineInstall
  ; StdUtils が返す hProc:XXXXXXXX から Windows のハンドルを取り出す。
  StrCpy $3 $2 "" 6
  System::Call 'kernel32::WaitForSingleObject(p 0x$3, i 0) i.r4'
  ${If} $4 != 258 ; WAIT_TIMEOUT
    ${StdUtils.WaitForProcEx} $1 $2
    Return
  ${EndIf}

  StrCpy $1 "running"
  StrCpy $3 ""
  ; FileOpen は書き込みを拒否するため、FILE_SHARE_READ | FILE_SHARE_WRITE で開く。
  System::Call 'kernel32::CreateFileW(w "$PLUGINSDIR\engine-status", i 0x80000000, i 3, p 0, i 3, i 0, p 0) p.r4'
  ${If} $4 != -1
    FileRead $4 $3
    FileClose $4
  ${EndIf}
  ClearErrors
FunctionEnd
!macroend
!endif
