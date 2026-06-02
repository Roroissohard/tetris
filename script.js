const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const colors = [
 null,
 "#CD8DE2",
 "#DDADEB",
 "#8CB3BA",
 "#99BBC2",
 "#598B95",
 "#DEDEDE",
 "#456B73"
];

const arena = Array.from({length:ROWS},()=>Array(COLS).fill(0));

const pieces = {
 T:[
  [0,1,0],
  [1,1,1],
  [0,0,0]
 ],
 O:[
  [2,2],
  [2,2]
 ],
 L:[
  [0,0,3],
  [3,3,3],
  [0,0,0]
 ],
 J:[
  [4,0,0],
  [4,4,4],
  [0,0,0]
 ],
 I:[
  [0,0,0,0],
  [5,5,5,5],
  [0,0,0,0],
  [0,0,0,0]
 ],
 S:[
  [0,6,6],
  [6,6,0],
  [0,0,0]
 ],
 Z:[
  [7,7,0],
  [0,7,7],
  [0,0,0]
 ]
};

const player = {
 pos:{x:0,y:0},
 matrix:null,
 score:0
};

function drawBlock(x,y,color){
 ctx.fillStyle=color;

 ctx.shadowBlur=15;
 ctx.shadowColor=color;

 ctx.fillRect(
  x*BLOCK+1,
  y*BLOCK+1,
  BLOCK-2,
  BLOCK-2
 );

 ctx.shadowBlur=0;
}

function draw(){
 ctx.fillStyle="#456B73";
 ctx.fillRect(0,0,canvas.width,canvas.height);

 arena.forEach((row,y)=>{
  row.forEach((value,x)=>{
   if(value)
    drawBlock(x,y,colors[value]);
  });
 });

 drawMatrix(player.matrix,player.pos);
}

function drawMatrix(matrix,offset){
 matrix.forEach((row,y)=>{
  row.forEach((value,x)=>{
   if(value){
    drawBlock(
      x+offset.x,
      y+offset.y,
      colors[value]
    );
   }
  });
 });
}

function collide(arena,player){
 const m=player.matrix;
 const o=player.pos;

 for(let y=0;y<m.length;y++){
  for(let x=0;x<m[y].length;x++){
   if(
    m[y][x] &&
    (arena[y+o.y] &&
    arena[y+o.y][x+o.x]) !==0
   ){
    return true;
   }
  }
 }
 return false;
}

function merge(arena,player){
 player.matrix.forEach((row,y)=>{
  row.forEach((value,x)=>{
   if(value){
    arena[y+player.pos.y][x+player.pos.x]=value;
   }
  });
 });
}

function rotate(matrix){
 for(let y=0;y<matrix.length;y++){
  for(let x=0;x<y;x++){
   [
    matrix[x][y],
    matrix[y][x]
   ]=[
    matrix[y][x],
    matrix[x][y]
   ];
  }
 }
 matrix.forEach(row=>row.reverse());
}

function arenaSweep(){
 let rowCount=1;

 outer:
 for(let y=arena.length-1;y>0;y--){
  for(let x=0;x<arena[y].length;x++){
   if(arena[y][x]===0){
    continue outer;
   }
  }

  const row=arena.splice(y,1)[0].fill(0);
  arena.unshift(row);

  player.score+=rowCount*100;
  rowCount*=2;
 }

 document.getElementById("score")
 .textContent=player.score;
}

function playerDrop(){
 player.pos.y++;

 if(collide(arena,player)){
  player.pos.y--;
  merge(arena,player);
  arenaSweep();
  playerReset();
 }

 dropCounter=0;
}

function playerMove(dir){
 player.pos.x+=dir;

 if(collide(arena,player)){
  player.pos.x-=dir;
 }
}

function playerReset(){
 const types="TJLOSZI";
 player.matrix=
 pieces[types[Math.random()*types.length|0]];

 player.pos.y=0;
 player.pos.x=
 (COLS/2|0)-
 (player.matrix[0].length/2|0);

 if(collide(arena,player)){
  arena.forEach(row=>row.fill(0));
  player.score=0;
 }
}

function hardDrop(){
 while(!collide(arena,player)){
  player.pos.y++;
 }
 player.pos.y--;
 merge(arena,player);
 arenaSweep();
 playerReset();
}

document.addEventListener("keydown",e=>{
 if(e.key==="ArrowLeft") playerMove(-1);
 if(e.key==="ArrowRight") playerMove(1);
 if(e.key==="ArrowDown") playerDrop();

 if(e.key==="ArrowUp"){
  rotate(player.matrix);

  if(collide(arena,player)){
   rotate(player.matrix);
   rotate(player.matrix);
   rotate(player.matrix);
  }
 }

 if(e.code==="Space"){
  hardDrop();
 }
});

let dropCounter=0;
let lastTime=0;

function update(time=0){
 const delta=time-lastTime;
 lastTime=time;

 dropCounter+=delta;

 if(dropCounter>700){
  playerDrop();
 }

 draw();
 requestAnimationFrame(update);
}

playerReset();
update();