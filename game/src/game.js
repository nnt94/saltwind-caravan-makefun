// SALTWIND CARAVAN — boot stub, replaced by the full game below in
// this same build session. Kept so the first pushed commit already
// opens in a browser without a missing-module error.
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.fillStyle = '#f3ead8';
ctx.fillRect(0, 0, 1280, 720);
ctx.fillStyle = '#24304f';
ctx.font = '700 44px Georgia, serif';
ctx.textAlign = 'center';
ctx.fillText('SALTWIND CARAVAN', 640, 340);
ctx.font = '20px Georgia, serif';
ctx.fillText('the wind is rising…', 640, 385);
