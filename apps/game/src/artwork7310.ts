// Original line art, drawn straight onto the export canvas with no network assets.
export function artwork(c:CanvasRenderingContext2D,accent:string,cup:boolean){
 c.save()
 c.translate(882,260)
 const glow=c.createRadialGradient(0,0,1,0,0,272)
 glow.addColorStop(0,accent+"55");glow.addColorStop(1,accent+"00")
 c.fillStyle=glow;c.fillRect(-290,-290,580,580)
 for(let i=0;i<36;i++){
  c.rotate(Math.PI/18);c.fillStyle=accent+"33";c.fillRect(0,-178,3, i%3?10:21)
 }
 c.strokeStyle=accent;c.lineWidth=7;c.lineJoin="round";c.lineCap="round"
 if(cup){
  for(const x of [-1,1]){
   c.beginPath();c.moveTo(x*78,-76);c.lineTo(x*118,-76);c.quadraticCurveTo(x*115,-10,x*49,4);c.stroke()
  }
  c.beginPath();c.moveTo(-78,-96);c.lineTo(78,-96);c.bezierCurveTo(76,68,-76,68,-78,-96);c.closePath()
  const metal=c.createLinearGradient(-78,0,78,0)
  metal.addColorStop(0,accent);metal.addColorStop(.33,"white");metal.addColorStop(.8,accent);metal.addColorStop(1,accent+"66")
  c.fillStyle=metal;c.fill();c.stroke()
  c.fillRect(-10,22,20,60);c.fillRect(-48,77,96,12);c.fillRect(-65,98,130,12)
  c.fillStyle="#102536";c.font="900 48px sans-serif";c.textAlign="center";c.fillText("27",0,-21)
 }else{
  c.rotate(-.25);c.beginPath();c.arc(0,0,114,0,2*Math.PI);c.stroke()
  c.fillStyle=accent
  for(let i=0;i<5;i++){
   c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(0,-46);c.lineTo(0,-86);c.stroke()
   c.beginPath();c.moveTo(-36,-108);c.lineTo(0,-80);c.lineTo(36,-108);c.closePath();c.fill()
  }
  c.beginPath();for(let i=0;i<5;i++)c.lineTo(Math.sin(i*2*Math.PI/5)*50,-Math.cos(i*2*Math.PI/5)*50)
  c.fill()
 }
 c.restore()
}
