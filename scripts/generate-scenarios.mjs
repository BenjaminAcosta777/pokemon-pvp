import { mkdirSync, writeFileSync } from 'node:fs';

// Reproducible vector illustrations for the four battle environments.
const output = new URL('../public/escenarios/v2/', import.meta.url);
mkdirSync(output, { recursive: true });

function scene(name, seed, colors, decorate) {
    let state = seed >>> 0;
    const rnd = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
    const between = (a, b) => a + rnd() * (b - a);
    const pick = values => values[Math.floor(rnd() * values.length)];
    const n = x => Math.round(x * 10) / 10;
    const out = [];
    const path = (d, fill, extra = '') => out.push(`<path d="${d}" fill="${fill}" ${extra}/>`);
    const poly = (points, fill, extra = '') => out.push(`<polygon points="${points.map(p => p.map(n).join(',')).join(' ')}" fill="${fill}" ${extra}/>`);
    const ellipse = (x, y, rx, ry, fill, extra = '') => out.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`);
    const rect = (x, y, w, h, fill) => out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`);
    const line = (x, y, xx, yy, color, opacity = 1, width = 1) => out.push(`<path d="M${n(x)} ${n(y)}L${n(xx)} ${n(yy)}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}"/>`);
    rect(0, 0, 1000, 600, 'url(#sky)');
    ellipse(colors.sunX ?? 760, 95, 74, 74, 'url(#glow)');
    if (name !== 'estadio') ellipse(colors.sunX ?? 760, 95, 24, 24, colors.sun, 'opacity=".8"');
    for (let i = 0; i < 28; i++) {
        const x = between(-80, 1000), y = between(18, 150), w = between(22, 145);
        path(`M${n(x)} ${n(y)}q${n(w * .35)} -7 ${n(w)} 0q-${n(w * .4)} 4 -${n(w)} 0`, colors.cloud, `opacity="${n(between(.12, .38))}"`);
    }
    decorate({ rnd, between, pick, n, path, poly, ellipse, rect, line });
    // The open playing surface begins at the same horizon in every scene.
    path('M0 230 Q250 211 500 227 T1000 222 L1000 600 H0Z', 'url(#ground)');
    path('M-40 307 Q200 240 505 254 T1040 301 L1040 323 Q770 280 500 281 T-40 335Z', colors.rim, 'opacity=".55"');
    ellipse(500, 405, 465, 116, colors.edge, 'opacity=".32"');
    ellipse(500, 395, 456, 107, 'url(#field)');
    ellipse(500, 395, 448, 101, 'none', `stroke="${colors.line}" stroke-opacity=".48" stroke-width="2"`);
    path('M52 405 Q500 434 948 405', 'none', `stroke="${colors.line}" stroke-opacity=".2" stroke-width="2"`);
    if (name === 'estadio') {
        ellipse(500, 395, 365, 76, 'none', `stroke="${colors.line}" stroke-opacity=".65" stroke-width="3"`);
        line(500, 319, 500, 471, colors.line, .55, 2);
        ellipse(500, 395, 57, 15, 'none', `stroke="${colors.line}" stroke-opacity=".6" stroke-width="2"`);
    } else {
        for (let i = 0; i < 75; i++) {
            const x = rnd() < .5 ? between(0, 110) : between(890, 1000);
            const y = between(258, 540), size = between(2, 8) * (y / 350);
            if (name === 'bosque') {
                for (let j = -1; j <= 1; j++) line(x, y, x + j * size, y - size * between(.6, 1.5), '#315d3e', .8, 1.5);
                if (i % 9 === 0) ellipse(x, y - size, 2.2, 2.2, '#f2d38b');
            } else if (name === 'helado') {
                line(x - size, y, x, y - size * .3, '#d7eff7', .8, 1.5);
                line(x, y - size * .3, x + size, y + size * .2, '#477e9d', .65, 1.3);
            } else {
                poly([[x-size,y],[x-size*.4,y-size*.5],[x+size*.6,y-size*.35],[x+size,y]], '#8c6040');
                line(x-size*.4,y-size*.5,x+size*.6,y-size*.35,'#e0ae75',.7,1.2);
            }
        }
    }
    // Directional marks become larger towards the foreground.
    for (let i = 0; i < 950; i++) {
        const x = between(0, 1000), y = between(232, 600);
        const scale = .35 + (y - 232) / 210;
        const w = between(1, 6) * scale, h = between(.4, 1.3) * scale;
        ellipse(x, y, w, h, pick([colors.line, colors.edge, colors.rim]), `opacity="${n(between(.09, .29))}"`);
    }
    for (let i = 0; i < 30; i++) {
        const x = between(0, 1000), y = between(500, 600);
        line(x, y, x + between(6, 25), y - 1, colors.line, .18, 1.2);
    }
    // Foreground foliage and stone frame the field without covering the combatants.
    for (const side of [-1, 1]) {
        const edgeX = side < 0 ? 0 : 1000;
        for (let i = 0; i < 18; i++) {
            const y = between(305, 540), x = edgeX - side * between(-12, 38);
            const r = between(5, 17) * (y / 400);
            if (name === 'bosque') {
                ellipse(x, y + r * .3, r * 1.2, r * .35, '#173e32', 'opacity=".5"');
                for (let j = 0; j < 6; j++) {
                    const dx = between(-r, r), dy = between(r * .5, r * 1.7);
                    path(`M${n(x)} ${n(y)} Q${n(x+dx*.2)} ${n(y-dy)} ${n(x+dx)} ${n(y-dy)} Q${n(x+dx*.8)} ${n(y-dy*.2)} ${n(x)} ${n(y)}`, pick(['#376b43','#52824e','#67955b']));
                }
                if (i % 4 === 0) {
                    line(x,y,x+2,y-r*1.8,'#658a4a',1,1.5);
                    ellipse(x+2,y-r*1.8,3.2,3.2,'#e2ba73');
                }
            } else if (name === 'helado') {
                poly([[x-r,y],[x-r*.5,y-r*.8],[x+r*.1,y-r*2.2],[x+r*.65,y-r*.9],[x+r,y]], '#79aac3');
                poly([[x+r*.1,y-r*2.2],[x+r*.65,y-r*.9],[x+r,y],[x,y-r*.2]], '#4d84a6');
                line(x-r*.5,y-r*.8,x+r*.1,y-r*2.2,'#e1f5f8',.9,1.5);
            } else if (name === 'yermo') {
                ellipse(x,y+2,r*1.4,r*.35,'#604535','opacity=".4"');
                poly([[x-r,y],[x-r*.8,y-r*.55],[x-r*.15,y-r*.9],[x+r*.7,y-r*.5],[x+r,y]], '#976342');
                poly([[x-r*.8,y-r*.55],[x-r*.15,y-r*.9],[x+r*.7,y-r*.5],[x,y-r*.42]], '#c58a58');
            }
        }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="900" viewBox="0 0 1000 600"><defs>
      <linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${colors.sky}"/><stop offset="1" stop-color="${colors.horizon}"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="${colors.sun}" stop-opacity=".8"/><stop offset="1" stop-color="${colors.sun}" stop-opacity="0"/></radialGradient>
      <linearGradient id="ground" x2="0" y2="1"><stop stop-color="${colors.rim}"/><stop offset="1" stop-color="${colors.edge}"/></linearGradient>
      <linearGradient id="field" x2=".15" y2="1"><stop stop-color="${colors.rim}"/><stop offset=".5" stop-color="${colors.field}"/><stop offset="1" stop-color="${colors.edge}"/></linearGradient>
    </defs>${out.join('')}</svg>`;
    writeFileSync(new URL(name + '.svg', output), svg);
}

function ridges(api, palettes) {
    const { between, poly, path, n } = api;
    palettes.forEach((palette, layer) => {
        const base = 190 + layer * 15;
        const points = [[-30, 245]];
        for (let x = -30; x <= 1050; x += between(45, 100)) points.push([x, base - between(12, 65 - layer * 9)]);
        points.push([1050, 250]);
        poly(points, palette[0]);
        for (let i = 2; i < points.length - 2; i++) {
            const [x, y] = points[i];
            poly([[x, y], [x + between(10, 38), base + 18], [points[i + 1][0], points[i + 1][1]], [x + 6, y + 8]], palette[1], 'opacity=".7"');
        }
        path(`M0 ${base + 24} Q260 ${base + 10} 500 ${base + 20} T1000 ${base + 15} V250 H0Z`, palette[0]);
    });
}

scene('yermo', 82, {
    sky:'#547e9b', horizon:'#f2c68f', sun:'#ffe3a6', cloud:'#fff0d0', rim:'#b88b59', field:'#a77b4e', edge:'#77543a', line:'#e5bc80'
}, api => {
    const { between, poly, path, ellipse, line } = api;
    ridges(api, [['#9c827c','#b59a8a'], ['#9c674b','#c18b61']]);
    for (const [x, scale] of [[-20,1.2],[115,.72],[850,.95],[1000,1.25]]) {
        const y = 232, w = 105 * scale, h = 125 * scale;
        poly([[x-w,y],[x-w*.7,y-h*.42],[x-w*.4,y-h*.48],[x-w*.3,y-h],[x+w*.24,y-h*.98],[x+w*.4,y-h*.57],[x+w*.75,y-h*.35],[x+w,y]], '#925837');
        poly([[x-w*.3,y-h],[x+w*.24,y-h*.98],[x+w*.4,y-h*.57],[x+w*.75,y-h*.35],[x+w*.2,y-h*.48]], '#c78351');
        for (let j=1;j<5;j++) line(x-w*.48,y-h*j/6,x+w*.37,y-h*j/6-2,'#e4a66a',.55,2);
        for(let j=1;j<5;j++) {
            const yy=y-h*j/6;
            path(`M${x-w*.38} ${yy+3} q${w*.22} -5 ${w*.42} -1 t${w*.35} -2`, 'none', 'stroke="#70482f" stroke-opacity=".45" stroke-width="1.5"');
        }
        for(let j=0;j<5;j++) {
            const xx=x+between(-w*.24,w*.18), yy=y-h*between(.45,.9);
            path(`M${xx} ${yy} l-3 9 5 7 -2 11`, 'none', 'stroke="#754a34" stroke-opacity=".55" stroke-width="1.5"');
        }
    }
    for(let i=0;i<42;i++) {
        const x=between(0,1000), y=between(213,239), r=between(2,9);
        ellipse(x,y,r*1.4,r*.32,'#704c38','opacity=".35"');
        poly([[x-r,y],[x-r*.6,y-r*.7],[x+r*.3,y-r],[x+r,y]],'#9e6745');
    }
});

scene('bosque', 719, {
    sky:'#477d80', horizon:'#c3df9e', sun:'#e5f7b2', cloud:'#d5e9c7', rim:'#64985d', field:'#477e50', edge:'#284e3d', line:'#a7ce82', sunX:570
}, api => {
    const { between, pick, poly, ellipse, path, line } = api;
    ridges(api, [['#669583','#7da88b'], ['#46765e','#558464']]);
    function tree(x,y,h,depth) {
        const w=h*.12;
        poly([[x-w,y],[x-w*.6,y-h*.6],[x-w*.8,y-h],[x+w*.65,y-h],[x+w*.55,y-h*.35],[x+w*1.5,y]], depth ? '#493d30' : '#536346');
        line(x-w*.2,y-3,x-w*.15,y-h*.8,'#9a7952',.7,Math.max(1,w*.19));
        if(depth) {
            line(x,y-h*.48,x-w*2,y-h*.78,'#493d30',1,w*.45);
            line(x,y-h*.57,x+w*1.8,y-h*.85,'#493d30',1,w*.36);
            for(let j=0;j<7;j++) {
                const xx=x+between(-w*.5,w*.5), yy=y-between(0,h*.55);
                path(`M${xx} ${yy} q-3 -5 1 -12`, 'none', 'stroke="#756044" stroke-opacity=".8" stroke-width="1.5"');
            }
        }
        for(let k=0;k<9;k++) {
            const xx=x+between(-h*.35,h*.35), yy=y-h+between(-h*.1,h*.24);
            ellipse(xx,yy,h*between(.14,.28),h*between(.12,.24),pick(depth?['#214e3c','#28583e','#32664a']:['#41795a','#508362','#5e9068']));
            if(depth) for(let leaf=0;leaf<10;leaf++) {
                const lx=xx+between(-h*.12,h*.12), ly=yy+between(-h*.11,h*.08), r=between(2,6);
                path(`M${lx-r} ${ly} q${r} ${-r} ${2*r} 0 q${-r} ${r*.5} ${-2*r} 0`, pick(['#447650','#54845a','#376848']), 'opacity=".8"');
            }
        }
    }
    for(let x=-15;x<1040;x+=between(20,37)) tree(x,220,between(35,68),false);
    for(const x of [-30,40,115,895,970,1040]) tree(x,237,between(160,235),true);
    for(let i=0;i<90;i++) {
        const x=between(0,1000), y=between(218,242);
        ellipse(x,y,between(3,13),between(2,6),pick(['#356345','#42764a','#547f4c']));
        if(rndFlower(i)) ellipse(x,y-3,1.6,1.6,'#e6cb76');
    }
    function rndFlower(i) { return i % 8 === 0; }
});

scene('helado', 367, {
    sky:'#547eae', horizon:'#c5e5f0', sun:'#f2faff', cloud:'#e0f7ff', rim:'#92bdce', field:'#75a8bb', edge:'#4d7997', line:'#dbf5ff', sunX:260
}, api => {
    const { between, poly, path, line }=api;
    ridges(api,[['#7896ad','#a8c3d2'],['#668da7','#8fb4c6']]);
    for(const [x,w,h] of [[-15,115,118],[120,68,82],[920,95,108],[1020,110,130]]) {
        poly([[x-w,232],[x-w*.8,232-h*.55],[x-w*.3,232-h],[x+w*.22,232-h*.92],[x+w*.6,232-h*.48],[x+w,232]], '#87adc3');
        poly([[x-w*.3,232-h],[x+w*.22,232-h*.92],[x+w*.6,232-h*.48],[x+w*.18,232-h*.58]], '#5d90b0');
        poly([[x-w*.8,232-h*.55],[x-w*.3,232-h],[x+w*.22,232-h*.92],[x+w*.07,232-h*.75],[x-w*.2,232-h*.82]], '#d6eaf0');
        for(let j=0;j<5;j++) {
            const xx=x+between(-w*.5,w*.3), yy=232-between(12,h*.5);
            line(xx,yy,xx-5,yy+between(8,22),'#d5eef6',.7,1.5);
        }
    }
    for(let i=0;i<26;i++) {
        const x=between(-30,1030), y=between(214,238), h=between(8,34), w=h*.34;
        poly([[x-w,y],[x-w*.5,y-h*.7],[x+w*.3,y-h],[x+w,y-3]],'#86bbd2');
        poly([[x+w*.3,y-h],[x+w,y-3],[x,y-4]],'#5e94b7');
        line(x-w*.4,y-h*.65,x+w*.3,y-h,'#e0f7ff',.85,1.4);
    }
    path('M0 219 Q130 200 260 222 T510 220 T780 217 T1000 211 V242 H0Z','#c3dce5');
});

scene('estadio', 91, {
    sky:'#273d62', horizon:'#8f9bb3', sun:'#a9cbe8', cloud:'#b2c6df', rim:'#668a91', field:'#4b717d', edge:'#314d61', line:'#c2e3dd', sunX:500
}, api => {
    const { path, poly, line, ellipse }=api;
    path('M0 78 Q500 172 1000 78 V230 Q500 198 0 230Z','#293e58');
    path('M0 64 Q500 145 1000 64 L1000 82 Q500 164 0 82Z','#344c66');
    path('M0 64 Q500 145 1000 64', 'none', 'stroke="#9ab4c4" stroke-width="3"');
    for(let i=0;i<5;i++) {
        const y=92+i*23;
        path(`M0 ${y} Q500 ${y+84} 1000 ${y} L1000 ${y+8} Q500 ${y+92} 0 ${y+8}Z`,i%2?'#455c74':'#526b80');
        for(let x=0;x<1000;x+=11) {
            const yy=y+8+42*(1-Math.pow((x-500)/500,2));
            line(x,yy,x+3,yy+2,i%2?'#b2a784':'#82a8b6',.65,2);
            if(x%33===0) line(x+4,yy,x+6,yy-2,'#d4c59c',.65,2);
        }
    }
    for(const x of [55,285,715,945]) {
        line(x,139,x,40,'#26394c',1,5);
        poly([[x-28,35],[x+28,35],[x+23,47],[x-23,47]],'#405771');
        for(let j=-2;j<=2;j++) ellipse(x+j*9,40,3.5,3,'#f4e4a6');
    }
    for(const x of [140,390,610,860]) {
        const y=78+40*(1-Math.pow((x-500)/500,2));
        poly([[x-4,y],[x+4,y],[x+7,y+92],[x-5,y+92]], '#26384c');
        line(x+2,y+4,x+4,y+83,'#70899b',.8,2);
    }
});
