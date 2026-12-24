; エンジンを同梱しない Windows インストーラー用の NSIS スクリプト
; electron-builder の標準ダウンロード処理を使い、完了画面を省略してアプリを自動起動する
!define VOICEVOX_DOWNLOAD_INSTALLER
!ifndef BUILD_UNINSTALLER
!define VOICEVOX_AUTO_START_APP

; 空の customFinishPage で electron-builder の標準完了画面を省略する
!macro customFinishPage
!macroend

AutoCloseWindow true
!endif

!include "${__FILEDIR__}\installer.nsh"

!ifndef BUILD_UNINSTALLER
!include "UAC.nsh"
!include "WinMessages.nsh"

Var engineTarget

!macro engineChoice y target label
  ${NSD_CreateRadioButton} 0 ${y} 100% 18u "${label}"
  Pop $0
  nsDialogs::SetUserData $0 "${target}"
  ${NSD_OnClick} $0 selectEngine
  ${If} $engineTarget == "${target}"
    ${NSD_Check} $0
    ${NSD_SetFocus} $0
  ${EndIf}
!macroend

!macro customPageAfterChangeDir
  Page custom enginePageShow

  Function enginePageShow
    !insertmacro MUI_HEADER_TEXT "音声合成エンジンの選択" "インストール済みのエンジンは変更されません。"
    nsDialogs::Create 1018
    Pop $0
    ${If} $0 == "error"
      Abort
    ${EndIf}

    ${If} $engineTarget == ""
      StrCpy $engineTarget "default"
    ${EndIf}
    !insertmacro engineChoice 0u default "おまかせ（既定版）"
    !insertmacro engineChoice 22u windows-x64-cpu "CPU版"
    !insertmacro engineChoice 44u windows-x64-directml "DirectML版（GPU向け）"
    !insertmacro engineChoice 66u skip "エンジンのインストールをスキップ"
    nsDialogs::Show
  FunctionEnd

  Function selectEngine
    Pop $0
    nsDialogs::GetUserData $0
    Pop $engineTarget
  FunctionEnd
!macroend

; 全ユーザー向けのインストールでも、エンジンは昇格前のユーザーに導入する。
; プロセスハンドルと $PLUGINSDIR は起動した側のプロセスでのみ使う。
Function startEngineInstall
  InitPluginsDir
  ${StdUtils.ExecShellWaitEx} $1 $2 "$0" "open" 'install-engine --target $7 --if-missing --nsis-status-path "$PLUGINSDIR\engine-status"'
FunctionEnd

Function pollEngineInstall
  ; StdUtils が返す hProc:XXXXXXXX から Windows のハンドルを取り出す。
  StrCpy $3 $2 "" 6
  System::Call 'kernel32::WaitForSingleObject(p 0x$3, i 0) i.r4'
  ${If} $4 != 258 ; WAIT_TIMEOUT
    ${StdUtils.WaitForProcEx} $1 $2
    StrCpy $1 "done"
    Return
  ${EndIf}

  StrCpy $3 ""
  ; FileOpen は書き込みを拒否するため、FILE_SHARE_READ | FILE_SHARE_WRITE で開く。
  System::Call 'kernel32::CreateFileW(w "$PLUGINSDIR\engine-status", i 0x80000000, i 3, p 0, i 3, i 0, p 0) p.r4'
  ${If} $4 != -1
    FileRead $4 $3
    FileClose $4
  ${EndIf}
  ClearErrors
FunctionEnd

!macro customInstall
  ${IfNot} ${Silent}
  ${AndIf} $engineTarget != ""
  ${AndIf} $engineTarget != "skip"
    StrCpy $0 "$appExe"
    StrCpy $6 $mui.InstFilesPage.ProgressBar
    StrCpy $7 $engineTarget
    Call installEngine
    ; 失敗時も通常起動し、ウェルカム画面から再試行できるようにする。
    ClearErrors
  ${EndIf}
!macroend

; Section 内では命令ごとに NSIS がバーを更新するので、関数内で進捗を表示する。
Function installEngine
  !insertmacro UAC_AsUser_Call Function startEngineInstall ${UAC_SYNCREGISTERS}
  ${If} $1 != "ok"
    Return
  ${EndIf}
  SetDetailsPrint textonly
  DetailPrint "音声合成エンジンを準備しています..."
  SendMessage $6 ${PBM_SETRANGE32} 0 100
  SendMessage $6 ${PBM_SETPOS} 0 0
  ${Do}
    Sleep 250
    !insertmacro UAC_AsUser_Call Function pollEngineInstall ${UAC_SYNCREGISTERS}
    ${If} $1 != "ok"
      ${ExitDo}
    ${EndIf}
    StrCpy $4 $3 1
    StrCpy $5 $3 "" 1
    ${If} $4 == "D"
      DetailPrint "音声合成エンジンをダウンロードしています... $5%"
    ${ElseIf} $4 == "I"
      DetailPrint "音声合成エンジンをインストールしています... $5%"
    ${Else}
      ${Continue}
    ${EndIf}
    SendMessage $6 ${PBM_SETPOS} $5 0
  ${Loop}
  SendMessage $6 ${PBM_SETRANGE32} 0 30000
  SetDetailsPrint lastused
FunctionEnd
!endif
