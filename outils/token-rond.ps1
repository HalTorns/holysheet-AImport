# Découpe un token rond de 400 px. X, Y : centre de la tête ; Tete : sa hauteur. En % de l'image.
param(
  [Parameter(Mandatory)][string]$Source,
  [Parameter(Mandatory)][string]$Cible,
  [double]$X = 50, [double]$Y = 14, [double]$Tete = 16
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$image = [System.Drawing.Image]::FromFile((Resolve-Path -LiteralPath $Source).Path)
$token = New-Object System.Drawing.Bitmap 400, 400
$dessin = [System.Drawing.Graphics]::FromImage($token)
$dessin.SmoothingMode = 'AntiAlias'
$dessin.InterpolationMode = 'HighQualityBicubic'
$cote = $image.Height * $Tete * 1.5 / 100
$zone = New-Object System.Drawing.RectangleF ($image.Width * $X / 100 - $cote / 2), ($image.Height * $Y / 100 - $cote / 2), $cote, $cote
$disque = New-Object System.Drawing.Drawing2D.GraphicsPath
$disque.AddEllipse(8, 8, 384, 384)
$dessin.SetClip($disque)
$dessin.Clear([System.Drawing.ColorTranslator]::FromHtml('#1a1610'))
$dessin.DrawImage($image, (New-Object System.Drawing.RectangleF 0, 0, 400, 400), $zone, 'Pixel')
$dessin.ResetClip()
$dessin.DrawEllipse((New-Object System.Drawing.Pen ([System.Drawing.ColorTranslator]::FromHtml('#c9a24e')), 12), 8, 8, 384, 384)
$token.Save($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Cible), 'Png')
$dessin.Dispose(); $token.Dispose(); $image.Dispose()
