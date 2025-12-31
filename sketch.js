/*
  Title: Dream Loop with
  Description: 
    - 클릭하면 꿈(Chapter 1~3)이 계속 반복 + 전환 효
    - 키보드의 'Enter' 키를 누르면 꿈에서 깨어난다(탈출).
  Sound: dream_bgm.m4a
  스펀지밥 bgm + 느린 효과
*/

// 변수
let chapter = 0; // 0: Intro, 1~3: Dream Loop, 4: WAKE UP (Ending)
let bgmDream; // 배경음악

//배경용
let baseLayer, bokehLayer;
let seed = 1;
//루프용
let loopDuration = 300; 
let isTransitioning = false; // 전환 효과 사용 여부
let transitionTimer = 0;
let transitionDuration = 30;

///// 마지막 장면 폰트 세팅
let currentChapter = 1;
let chapterStartTime = 0;
const chapterDuration = 3000;

let endingText = "It's time to wake up.";
let charIndex = 0;
let lastTypingTime = 0;


//전체 설정
function preload() {
  soundFormats('m4a', 'mp3');
  bgmDream = loadSound('dream_bgm.m4a');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);

  if (bgmDream) {
    bgmDream.setVolume(0.5);
  }

  baseLayer = createGraphics(width, height);
  bokehLayer = createGraphics(width, height);
  
  //textFont('Georgia');
  textFont('Courier New');
  textStyle(BOLD);
}

function draw() {
  background(0);

  if (chapter === 0) {
    drawIntro();
  } else if (chapter === 4) {
    // 엔딩 화면 (탈출 성공)
    drawEnding();
  } else {
    // 1. 꿈 배경
    drawLoopingBackground();
    
    // 2. 전환 효과
    if (isTransitioning) {
      drawGlitchEffect();
      transitionTimer--;
      if (transitionTimer <= 0) {
        isTransitioning = false;
      }
    }
  // UI 텍스트 그리기
    drawUI();
  }
}

//탈출(enter를 누르면 루프가 멈추고 꿈이 끝남)
function keyPressed() {
  // Intro(0)나 엔딩(4)이 아닐 때, 꿈속(1,2,3)에서만 작동
  if (chapter > 0 && chapter < 4) {
    if (keyCode === ENTER) {
      chapter = 4; // 엔딩 챕터로 이동
      if (bgmDream) bgmDream.stop(); // 음악 정지
    }
  }
}

function drawEnding() {
  background(255); // 암전
  
  fill(0);
  textSize(48);
  textAlign(CENTER, CENTER);
  
  // 타자기 효과 (0.3초마다 한 글자씩 추가)
  if (millis() - lastTypingTime > 300 && charIndex < endingText.length) {
    charIndex++;
    lastTypingTime = millis();
  }
  
  // 현재까지의 글자만 잘라서 보여줌
  let currentString = endingText.substring(0, charIndex);
  text(currentString, width/2, height/2);
  
  // 커서 깜빡임 효과 (문장이 완성된 후에는 사라짐)
  if (charIndex < endingText.length) {
    if (frameCount % 60 < 30) {
      // 텍스트 너비를 계산해서 커서 위치 잡기
      let w = textWidth(currentString);
      rect(width/2 + w/2 + 5, height/2 - 19, 15, 44); 
    }
  }
}


// 꿈 배경과 전화 효과
function drawLoopingBackground() {
  let loopPhase = (frameCount % loopDuration) / loopDuration;
  let angle = loopPhase * TWO_PI;
  let blurAmount = map(sin(angle), -1, 1, 2, 10); //sin 함수를 이용해 블러의 강도 조절

  // 베이스 레이어를 가져와 블러 처리
  let blurredBase = baseLayer.get();
  blurredBase.filter(BLUR, blurAmount);
  image(blurredBase, 0, 0);

  
  let blurredBokeh = bokehLayer.get();
  blurredBokeh.filter(BLUR, blurAmount + 5);
  image(blurredBokeh, 0, 0);
}

// 화면 전환 효
function drawGlitchEffect() {
  for (let i = 0; i < 20; i++) {
    let y = random(height);
    let h = random(2, 10);
    fill(random(255), random(100, 200)); 
    if (random(1) < 0.3) fill(0); 
    noStroke();
    rect(0, y, width, h);
  }

  loadPixels();
  for (let i = 0; i < pixels.length; i += 4) {
    if (random(1) < 0.3) {
      let noiseVal = random(255);
      pixels[i] = noiseVal;     
      pixels[i + 1] = noiseVal; 
      pixels[i + 2] = noiseVal; 
      // 챕터3 노이즈 추가
      if (chapter === 3 && random(1) < 0.5) {
         pixels[i] = random(100, 255); 
         pixels[i+1] = 0;
         pixels[i+2] = 0;
      }
    }
  }
  updatePixels();
  
  //전체적인 flash 
  fill(255, random(50, 100));
  rect(0, 0, width, height);
}

// 챕터별 색감 초기
function initChapterScene(c) {
  seed = floor(random(10000));
  randomSeed(seed);
  noiseSeed(seed);

  let topC, bottomC, palette;
  // 챕터별 색상 지정
  if (c === 1) { 
    topC = color(190, 230, 255); bottomC = color(255, 205, 225);
    palette = [color(255, 220, 235), color(215, 235, 255), color(225, 255, 245), color(240, 230, 255), color(255, 245, 220)];
  } else if (c === 2) { 
    topC = color(165, 190, 255); bottomC = color(255, 190, 210);
    palette = [color(210, 200, 255), color(180, 240, 255), color(255, 210, 240), color(255, 245, 200), color(200, 255, 230)];
  } else if (c === 3) { 
    topC = color(40, 30, 80); bottomC = color(255, 160, 190);
    palette = [color(255, 180, 220), color(140, 210, 255), color(200, 170, 255), color(255, 240, 190), color(160, 255, 230)];
  }

  makeBase(topC, bottomC);
  makeBokeh(palette);
}

// 배경 레이어 생성
function makeBase(topC, bottomC) {
  baseLayer.clear();
  for (let y = 0; y < height; y++) {
    let t = y / (height - 1);
    let c = lerpColor(topC, bottomC, t);
    baseLayer.stroke(c);
    baseLayer.line(0, y, width, y);
  }
}

// 보케 생성
function makeBokeh(palette) {
  bokehLayer.clear();
  bokehLayer.noStroke();
  for (let i = 0; i < 40; i++) {
    let x = random(bokehLayer.width); let y = random(bokehLayer.height);
    let r = random(200, 500); let c = random(palette);
    drawRadialBlob(bokehLayer, x, y, r, c, random(0.05, 0.15));
  }
  for (let i = 0; i < 80; i++) {
    let x = random(bokehLayer.width); let y = random(bokehLayer.height);
    let r = random(50, 150); let c = random(palette);
    drawRadialBlob(bokehLayer, x, y, r, c, random(0.05, 0.1));
  }
}

// 빛 번짐 효과
function drawRadialBlob(pg, x, y, r, col, alphaVal) {
  pg.push();
  pg.translate(x,y);
  pg.noStroke();
  for(let i=r; i>0; i-=r/20){
    let stepAlpha = map(i, 0, r, alphaVal * 255, 0);
    pg.fill(red(col), green(col), blue(col), stepAlpha);
    pg.circle(0,0, i*2);
  }
  pg.pop();
}

// 인트로 테스트
function drawIntro() {
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(24);
  if (frameCount % 60 < 40) text("CLICK TO ENTER DREAM LOOP", width / 2, height / 2);
}

// 게임 중 텍스트
function drawUI() {
  fill(255);
  textAlign(LEFT, TOP);
  textSize(16);
  text("Chapter: " + chapter, 20, 20);
  
  // 힌트(enter 누르면 탈출)
  textSize(12);
  text("Press [ENTER] to Wake Up", 20, 40);
}

function mousePressed() {
  // Intro에서 첫 클릭
  if (chapter === 0) {
    if (bgmDream) bgmDream.loop();
    chapter = 1;
    initChapterScene(chapter);
    return;
  }

  // 이미 엔딩이면 무시
  if (chapter === 4) return;

  // 다음 챕터로 (무한 루프)
  chapter++;
  if (chapter > 3) chapter = 1; 
  
  initChapterScene(chapter);
  isTransitioning = true;
  transitionTimer = transitionDuration;
}

// 창에 맞추어 크기 조절
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  baseLayer = createGraphics(width, height);
  bokehLayer = createGraphics(width, height);
  if(chapter > 0 && chapter < 4) initChapterScene(chapter);
}