; Tauri ya asocia cada extensión (bundle.fileAssociations en tauri.conf.json) y les pone de ícono el del programa
; (ver crates/tauri-bundler/.../FileAssociation.nsh, el paso que arma Software\Classes\<name>\DefaultIcon). Esto
; corre después, y les cambia el ícono a los cuatro tipos por el propio de cada uno, para distinguirlos de un
; vistazo en el explorador. Los .ico viven en resources\icons\filetypes\ (ver bundle.resources), al lado del
; programa instalado. <name> tiene que ser exactamente el que tiene cada asociación en tauri.conf.json.
!macro NSIS_HOOK_POSTINSTALL
  WriteRegStr ${SHELL_CONTEXT} "Software\Classes\Markdown\DefaultIcon" "" "$INSTDIR\resources\icons\filetypes\md.ico"
  WriteRegStr ${SHELL_CONTEXT} "Software\Classes\Text\DefaultIcon" "" "$INSTDIR\resources\icons\filetypes\txt.ico"
  WriteRegStr ${SHELL_CONTEXT} "Software\Classes\JSON\DefaultIcon" "" "$INSTDIR\resources\icons\filetypes\json.ico"
  WriteRegStr ${SHELL_CONTEXT} "Software\Classes\YAML\DefaultIcon" "" "$INSTDIR\resources\icons\filetypes\yaml.ico"
  ; Que el explorador refresque los íconos ya, sin esperar a que se note solo.
  System::Call 'shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
!macroend
