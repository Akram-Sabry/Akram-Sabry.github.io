/* light path: the client marks row only, no 3D engine */
const ATLAS = '/assets/portfolio/19-marks-atlas.webp', ACELL = 256;
const MARKS = [
  { c:0, r:0, nw:215, nh:190 }, { c:1, r:0, nw:215, nh:201 }, { c:2, r:0, nw:215, nh:211 },
  { c:3, r:0, nw:215, nh:194 }, { c:4, r:0, nw:215, nh:202 }, { c:5, r:0, nw:215, nh:152 },
  { c:0, r:1, nw:156, nh:215 }, { c:1, r:1, nw:215, nh:177 }, { c:2, r:1, nw:214, nh:215 },
  { c:3, r:1, nw:144, nh:215 }, { c:4, r:1, nw:215, nh:197 }, { c:5, r:1, nw:207, nh:215 },
  { c:0, r:2, nw:207, nh:215 }, { c:1, r:2, nw:215, nh:165 }, { c:2, r:2, nw:172, nh:215 },
  { c:3, r:2, nw:215, nh:163 }, { c:4, r:2, nw:215, nh:80 },
  { c:5, r:2, nw:216, nh:216 }
];
const row = document.getElementById('marksRow');
if (row) {
  const atlasImg = new Image();
  atlasImg.onload = () => {
    row.innerHTML = '';
    MARKS.forEach(m => {
      const h = 108, w = Math.max(8, Math.round(h * (m.nw / m.nh)));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.drawImage(atlasImg, m.c * ACELL + (ACELL - m.nw) / 2, m.r * ACELL + (ACELL - m.nh) / 2, m.nw, m.nh, 0, 0, w, h);
      const cell = document.createElement('span');
      cell.className = 'mk';
      cell.style.aspectRatio = (m.nw / m.nh).toFixed(3);
      const img = new Image();
      img.alt = '';
      img.src = c.toDataURL('image/png');
      cell.appendChild(img);
      row.appendChild(cell);
    });
  };
  atlasImg.src = ATLAS;
}
