$shell = New-Object -ComObject WScript.Shell
$desktop = [Environment]::GetFolderPath('Desktop')
$targetPath = "$PSScriptRoot\dist\win-unpacked\定时关机.exe"
$shortcut = $shell.CreateShortcut("$desktop\定时关机.lnk")
$shortcut.TargetPath = $targetPath
$shortcut.WorkingDirectory = "$PSScriptRoot\dist\win-unpacked"
$shortcut.Description = "定时关机工具"
$shortcut.Save()
Write-Host "快捷方式已创建到桌面: $desktop\定时关机.lnk"