$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$artifactDir = Join-Path $projectRoot "artifacts"
$pptxPath = Join-Path $artifactDir "ReadLoop-demo.pptx"
$videoPath = Join-Path $artifactDir "ReadLoop-demo.mp4"
$homeImage = Join-Path $projectRoot "docs\images\dashboard-desktop.png"
$wordImage = Join-Path $projectRoot "docs\images\reader-word-card-desktop.png"
$calendarImage = Join-Path $projectRoot "docs\images\learning-calendar.png"
$reviewImage = Join-Path $projectRoot "docs\images\review-complete.png"

New-Item -ItemType Directory -Force -Path $artifactDir | Out-Null

function To-Bgr([int]$red, [int]$green, [int]$blue) {
  return $red + (256 * $green) + (65536 * $blue)
}

function Set-TextStyle(
  [object]$range,
  [string]$fontName,
  [double]$fontSize,
  [int]$color,
  [int]$bold = 0
) {
  $range.Font.Name = $fontName
  $range.Font.Size = $fontSize
  $range.Font.Color.RGB = $color
  $range.Font.Bold = $bold
}

function Add-Text(
  [object]$slide,
  [string]$text,
  [double]$left,
  [double]$top,
  [double]$width,
  [double]$height,
  [double]$fontSize,
  [int]$color,
  [int]$bold = 0,
  [string]$fontName = "Microsoft YaHei UI"
) {
  $shape = $slide.Shapes.AddTextbox(1, $left, $top, $width, $height)
  $shape.TextFrame.WordWrap = -1
  $shape.TextFrame.MarginLeft = 0
  $shape.TextFrame.MarginRight = 0
  $shape.TextFrame.MarginTop = 0
  $shape.TextFrame.MarginBottom = 0
  $shape.TextFrame.TextRange.Text = $text
  Set-TextStyle $shape.TextFrame.TextRange $fontName $fontSize $color $bold
  return $shape
}

function Add-Accent([object]$slide, [int]$color) {
  $shape = $slide.Shapes.AddShape(1, 0, 0, 960, 8)
  $shape.Fill.ForeColor.RGB = $color
  $shape.Line.Visible = 0
}

function Add-Footer([object]$slide, [string]$pageText) {
  Add-Text $slide "ReadLoop" 54 508 140 16 9 $script:softInk 0 | Out-Null
  Add-Text $slide $pageText 854 508 52 16 9 $script:softInk 0 | Out-Null
}

function Add-SpeakerNotes([object]$slide, [string]$notes) {
  try {
    $notesRange = $slide.NotesPage.Shapes.Placeholders(2).TextFrame.TextRange
    $notesRange.Text = $notes
    $notesRange.Font.Name = "Microsoft YaHei"
    $notesRange.Font.Size = 12
  }
  catch {
    return
  }
}

function Set-Timing([object]$slide, [int]$seconds) {
  $slide.SlideShowTransition.Duration = $seconds
  $slide.SlideShowTransition.AdvanceOnTime = -1
  $slide.SlideShowTransition.AdvanceTime = $seconds
}

function Add-ScreenshotSlide(
  [object]$presentation,
  [string]$imagePath,
  [string]$title,
  [string]$body,
  [string]$notes,
  [int]$seconds,
  [int]$pageNumber
) {
  $slide = $presentation.Slides.Add($presentation.Slides.Count + 1, 12)
  $slide.Background.Fill.ForeColor.RGB = $script:canvas
  Add-Accent $slide $script:accent
  Add-Text $slide $title 360 72 540 54 32 $script:ink 1 | Out-Null
  Add-Text $slide $body 360 138 520 230 17 $script:softInk 0 | Out-Null
  $picture = $slide.Shapes.AddPicture(
    $imagePath,
    0,
    -1,
    76,
    26,
    210,
    454
  )
  $picture.Line.Visible = -1
  $picture.Line.ForeColor.RGB = $script:border
  $picture.Line.Weight = 1
  Add-Footer $slide "$pageNumber / 8"
  Add-SpeakerNotes $slide $notes
  Set-Timing $slide $seconds
  return $slide
}

$ppt = $null
$presentation = $null

try {
  $ppt = New-Object -ComObject PowerPoint.Application
  $ppt.Visible = -1
  $presentation = $ppt.Presentations.Add()
  $presentation.PageSetup.SlideWidth = 960
  $presentation.PageSetup.SlideHeight = 540

  $script:canvas = To-Bgr 246 247 245
  $script:surface = To-Bgr 255 255 255
  $script:ink = To-Bgr 24 24 24
  $script:softInk = To-Bgr 80 86 81
  $script:accent = To-Bgr 31 107 97
  $script:warm = To-Bgr 154 103 0
  $script:border = To-Bgr 226 231 227

  $slide = $presentation.Slides.Add(1, 12)
  $slide.Background.Fill.ForeColor.RGB = $script:canvas
  Add-Accent $slide $script:accent
  $coverPicture = $slide.Shapes.AddPicture($homeImage, 0, -1, 710, 0, 250, 540)
  $coverPicture.Line.Visible = 0
  Add-Text $slide "READLOOP" 64 86 360 24 12 $script:accent 1 | Out-Null
  Add-Text $slide "ReadLoop" 60 126 520 72 44 $script:ink 1 "Microsoft YaHei UI" | Out-Null
  Add-Text $slide "外刊阅读与复习助手" 64 204 480 46 25 $script:ink 0 | Out-Null
  Add-Text $slide (
    "从真实文章中的查词开始，把值得记住的表达保存下来，" +
    "再通过有间隔的复习重新带回语境。"
  ) 64 274 520 92 17 $script:softInk 0 | Out-Null
  Add-Text $slide "学院活动原创赛道 · 外刊学习助手" 64 442 480 26 12 $script:softInk 0 | Out-Null
  Add-SpeakerNotes $slide (
    "开场：ReadLoop 把阅读、语境查词和复习连接起来，" +
    "目标不是增加一个聊天框，而是让每次阅读留下可以继续使用的内容。"
  )
  Set-Timing $slide 18

  $slide = $presentation.Slides.Add($presentation.Slides.Count + 1, 12)
  $slide.Background.Fill.ForeColor.RGB = $script:canvas
  Add-Accent $slide $script:accent
  Add-Text $slide "阅读之后，单词没有进入复习" 54 60 820 54 32 $script:ink 1 | Out-Null
  Add-Text $slide (
    "许多学习者会频繁查词，却很少回看原文。" +
    "ReadLoop 用一条连续流程解决这个问题。"
  ) 54 126 790 62 16 $script:softInk 0 | Out-Null
  $steps = @(
    @("01", "导入文章", "粘贴正文，或导入 TXT、Markdown、DOCX"),
    @("02", "在原文中查词", "点击单词，同时保留当前句子和来源文章"),
    @("03", "保存与复习", "掌握度决定下一次复习时间"),
    @("04", "回看学习记录", "首页显示连续天数，年度日历保留每日记录")
  )
  $top = 212
  foreach ($step in $steps) {
    Add-Text $slide $step[0] 62 $top 42 28 14 $script:warm 1 | Out-Null
    Add-Text $slide $step[1] 122 $top 190 30 19 $script:ink 1 | Out-Null
    Add-Text $slide $step[2] 324 $top 560 40 14 $script:softInk 0 | Out-Null
    $rule = $slide.Shapes.AddShape(1, 62, ($top + 58), 800, 1)
    $rule.Fill.ForeColor.RGB = $script:border
    $rule.Line.Visible = 0
    $top += 72
  }
  Add-Footer $slide "2 / 8"
  Add-SpeakerNotes $slide (
    "这段介绍产品闭环。强调查词结果不是脱离语境的卡片，" +
    "而是与当前句子和来源文章一起保存。"
  )
  Set-Timing $slide 24

  Add-ScreenshotSlide $presentation $homeImage (
    "首页直接给出下一步学习"
  ) (
    "继续阅读、今日到期单词和个人词库都放在首屏。" +
    "最近学习区域可以打开年度记录，而不是只显示一个连续天数。"
  ) (
    "演示首页时先指出继续阅读卡片，再指出今日到期和年度学习入口。"
  ) 24 3 | Out-Null

  Add-ScreenshotSlide $presentation $wordImage (
    "查词卡保留当前语境"
  ) (
    "点击正文中的单词后，界面同时显示基础释义、原句和文章背景。" +
    "用户可以选择加入生词本，或请求 AI 语境解释。"
  ) (
    "演示时点击 deliberate，展示音标、中文释义和含该词的原句。" +
    "说明保存的是完整语境。"
  ) 25 4 | Out-Null

  Add-ScreenshotSlide $presentation $reviewImage (
    "两阶段复习同时检查理解和迁移"
  ) (
    "第一阶段逐个展示完整原句，目标词加粗但不挖空。" +
    "全部完成后，AI 把本轮词编成新短文，点击不认识的词进行迁移复查。"
  ) (
    "演示完整原句判断、AI 情境短文和点击生词复查。" +
    "已有词回到原句，新词加入生词本并进入后续复习。"
  ) 25 5 | Out-Null

  Add-ScreenshotSlide $presentation $calendarImage (
    "年度日历保留每天的学习证据"
  ) (
    "年度视图显示 12 个月，点击月份可以查看当天阅读的文章、" +
    "复习词数和学习分钟。没有记录的月份也有明确空状态。"
  ) (
    "演示最近学习入口，打开 2026 年日历，并点击一个月份查看记录。"
  ) 24 6 | Out-Null

  $slide = $presentation.Slides.Add($presentation.Slides.Count + 1, 12)
  $slide.Background.Fill.ForeColor.RGB = $script:canvas
  Add-Accent $slide $script:accent
  Add-Text $slide "AI 增强功能有明确边界" 54 60 820 54 32 $script:ink 1 | Out-Null
  Add-Text $slide (
    "前端只发送当前选中的单词或句子。" +
    "DeepSeek Key 保存在服务端，不进入浏览器或导出文件。"
  ) 54 126 800 62 16 $script:softInk 0 | Out-Null
  Add-Text $slide "体验额度" 64 224 330 30 20 $script:ink 1 | Out-Null
  Add-Text $slide (
    "每位访问者每天 20 次`r`n" +
    "每位访问者每分钟 6 次`r`n" +
    "全站每天 100 次"
  ) 64 270 330 122 16 $script:softInk 0 | Out-Null
  Add-Text $slide "预算与隐私" 500 224 350 30 20 $script:ink 1 | Out-Null
  Add-Text $slide (
    "应用侧累计约 5 元后停止调用`r`n" +
    "访客标识使用不可逆哈希`r`n" +
    "Blob 只保存计数和预算"
  ) 500 270 350 122 16 $script:softInk 0 | Out-Null
  Add-Text $slide (
    "原创示例文章与离线词典附带许可说明，" +
    "AI 失败时阅读、查词、生词本和复习仍然可用。"
  ) 64 424 790 50 15 $script:softInk 0 | Out-Null
  Add-Footer $slide "7 / 8"
  Add-SpeakerNotes $slide (
    "强调 AI 是增强能力，不是主流程依赖。" +
    "额度、预算和隐私约束都由服务端执行。"
  )
  Set-Timing $slide 25

  $slide = $presentation.Slides.Add($presentation.Slides.Count + 1, 12)
  $background = $slide.Shapes.AddShape(1, 0, 0, 960, 540)
  $background.Fill.ForeColor.RGB = $script:accent
  $background.Line.Visible = 0
  Add-Text $slide "ReadLoop" 64 112 620 80 48 $script:surface 1 "Microsoft YaHei UI" | Out-Null
  Add-Text $slide "让阅读留下可以继续复习的内容" 68 210 620 48 24 $script:surface 0 | Out-Null
  Add-Text $slide (
    "React 19 · TypeScript · Vite`r`n" +
    "EdgeOne Functions · Blob`r`n" +
    "18 个测试文件 · 73 个测试"
  ) 68 298 460 118 16 $script:surface 0 | Out-Null
  Add-Text $slide "完整源码、产品规格、AI 声明和演示脚本均在开源仓库中。" 68 454 760 28 12 $script:surface 0 | Out-Null
  Add-SpeakerNotes $slide (
    "收尾：总结技术栈、测试和提交材料。" +
    "提醒评审可以从仓库按 README 在本地运行。"
  )
  Set-Timing $slide 16

  if (Test-Path -LiteralPath $pptxPath) {
    Remove-Item -LiteralPath $pptxPath -Force
  }
  $presentation.SaveAs($pptxPath, 24)

  if (Test-Path -LiteralPath $videoPath) {
    Remove-Item -LiteralPath $videoPath -Force
  }

  $presentation.CreateVideo($videoPath, -1, 20, 1080, 30, 85)
  $deadline = (Get-Date).AddMinutes(8)
  while ((Get-Date) -lt $deadline) {
    Start-Sleep -Seconds 2
    $status = $presentation.CreateVideoStatus
    if ($status -eq 3) {
      break
    }
    if ($status -eq 4) {
      throw "PowerPoint video export failed."
    }
  }

  if (-not (Test-Path -LiteralPath $videoPath)) {
    throw "PowerPoint did not create the video before the timeout."
  }

  Write-Output $pptxPath
  Write-Output $videoPath
}
finally {
  if ($presentation) {
    $presentation.Close()
  }
  if ($ppt) {
    $ppt.Quit()
  }
}
