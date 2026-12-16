// Decorative paper-cut atlas. Map interaction, lettering, and unlock fog live above it.
function atlasLandscape(page = 0) {
 const palettes = [
  ['#211635','#493159','#a16b83','#685275','#4d3a65','#383951','#303b58','#3c6079'],
  ['#1d183a','#403363','#8b6898','#60547f','#493c69','#333852','#303d5c','#416483'],
  ['#251631','#522d54','#ad727e','#755475','#513859','#39354e','#333752','#495e79']
 ];
 const variant = Number.isSafeInteger(page) ? ((page % palettes.length) + palettes.length) % palettes.length : 0;
 const [night,dusk,horizon,far,mid,land,water,reflection] = palettes[variant];
 const id = 'moonbud-atlas-' + variant;
 const p = (d, fill, attrs = '') => `<path d="${d}" fill="${fill}" ${attrs}/>`;
 const c = (x,y,r,fill,attrs = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`;
 const g = (x,y,s,body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
 const ellipse = (x,y,rx,ry,fill,attrs = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attrs}/>`;
 const grad = suffix => `url(#${id}-${suffix})`;
 const outline = 'stroke="#241d37" stroke-width="1.45" stroke-linejoin="round"';
 const line = 'stroke-linecap="round" stroke-linejoin="round"';
 const sparkle = (x,y,s) => g(x,y,s,p('M0-5Q.8-.8 4 0Q.8.8 0 5Q-.8.8-4 0Q-.8-.8 0-5Z','#f8d7a5'));
 const pine = (x,y,s,t=0) => g(x,y,s,
  ellipse(1,1,12,2.8,'#211d35','opacity=".45"')+
  p('M-1 2L-1-25L1-25L2 2Z','#705569')+
  p('M0-34Q4-26 9-22L5-22Q8-16 13-13L8-13Q11-8 16-5Q9-1 1-4Q-8-1-15-5Q-10-9-7-13L-12-13Q-8-16-5-22L-8-21Q-3-27 0-34Z',t?'#465568':'#394758',outline)+
  p('M0-32Q1-26 6-23L2-23Q3-18 9-14L3-15Q6-9 11-6Q5-5 1-7Q-5-4-12-5Q-8-9-5-14L-3-13Q-1-19 0-32Z',t?'#5b6b79':'#4b6170')+
  p('M0-26L1-9M-6-10L0-12M1-15L5-13','none','stroke="#a0a0ad" stroke-width=".55" opacity=".45" '+line)
 );
 const light = (x,y,s=1) => g(x,y,s,
  c(0,-5,10,grad('light'))+
  p('M0 1V-8M-2-6L0-8L2-6','none','stroke="#60445a" stroke-width="1.5" '+line)+
  p('M-1.5-6H1.5L1-3H-1Z','#ffe4ad'));
 const home = (x,y,s=1,t=0) => g(x,y,s,
  ellipse(2,1,20,5,'#221d37','opacity=".62"')+
  c(1,-10,25,grad('light'),'opacity=".50"')+
  p('M-12-13L3-19L17-14V-2L1 2L-12-3Z','#9a6e80',outline)+
  p('M1-13L17-14V-2L1 2Z','#6d506e')+
  p('M-16-12L-6-26L8-23L20-14L3-10L-6-20L-12-11Z',t?'#8b597f':'#b67584',outline)+
  p('M-6-24L8-22L17-15L4-12Z',t?'#ab7594':'#d09196')+
  p('M7-23L10-24L12-22V-17L8-18Z','#795671',outline)+
  p('M-9-9L-5-10V-5L-9-4ZM7-8L11-9V-5L7-4Z','#ffda93')+
  p('M-3-1V-7Q-1-10 1-7V1Z','#47324f')+
  p('M-7-9V-5M9-8V-5','none','stroke="#a86c69" stroke-width=".7"'));
 const tower = (x,y,s=1,t=0) => g(x,y,s,
  p('M-6-22H6V0L0 2L-6 0Z',t?'#987e9a':'#8a7292',outline)+
  p('M1-20H5V-1L1 1Z','#624f77')+
  p('M-9-21Q-4-28 0-37Q3-28 9-21L5-19H-5Z',t?'#ad788f':'#80658e',outline)+
  p('M-6-22Q-2-27 0-34L2-25L5-22Z',t?'#cc98a3':'#aa84a6')+
  p('M-1-15Q0-17 1-15V-10H-1Z','#ffdfab')+
  c(0,-37,1.25,'#ddac9d'));
 const waterShape = 'M254 146C253 164 273 179 267 195C260 213 220 212 220 232C220 249 254 248 251 266C248 284 210 288 216 309C223 333 268 338 266 364C265 383 225 394 235 417L244 430H300C269 409 269 399 289 381C320 347 285 324 253 307C233 296 272 283 276 266C279 243 237 243 238 231C239 222 271 215 277 197C284 177 260 163 258 146Z';
 const stars = [[14,25],[27,48],[42,17],[51,61],[68,15],[100,22],[112,47],[128,30],[144,49],[157,24],[175,40],[193,15],[209,49],[227,26],[251,14],[267,35],[312,18],[336,34],[348,13],[15,62],[107,65],[135,66],[198,62],[340,62]];
 return `<svg viewBox="0 0 360 430" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" overflow="hidden">
 <defs>
  <linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${night}"/><stop offset=".56" stop-color="${dusk}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>
  <linearGradient id="${id}-land" x2="0" y2="1"><stop stop-color="${land}"/><stop offset="1" stop-color="#29243e"/></linearGradient>
  <linearGradient id="${id}-water" x2="0" y2="1"><stop stop-color="#7a7792"/><stop offset=".42" stop-color="${reflection}"/><stop offset="1" stop-color="${water}"/></linearGradient>
  <linearGradient id="${id}-moon" x2=".8" y2="1"><stop stop-color="#fff1c7"/><stop offset="1" stop-color="#e6aa9e"/></linearGradient>
  <radialGradient id="${id}-halo"><stop stop-color="#ffd3ab" stop-opacity=".33"/><stop offset="1" stop-color="#ffd3ab" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-light"><stop stop-color="#ffd08a" stop-opacity=".53"/><stop offset="1" stop-color="#ffd08a" stop-opacity="0"/></radialGradient>
  <pattern id="${id}-paper" width="22" height="17" patternUnits="userSpaceOnUse"><path d="M2 6h1m13 7h1m-7-10h.7m10 5h.5M6 15h.5" stroke="#fde9d4" stroke-width=".55" opacity=".18"/></pattern>
 </defs>
 <rect width="360" height="150" fill="${grad('sky')}"/>
 ${stars.map(([x,y],i)=>c(x,y,i%6===1?.95:.53,i%3?'#e6cfdf':'#ffdcad',`opacity="${i%4===0?.43:.77}"`)).join('')}
 ${sparkle(32,36,.60)+sparkle(137,19,.55)+sparkle(214,34,.66)+sparkle(332,48,.49)}
 ${c(84,43,47,grad('halo'))}
 ${ellipse(84,43,24,24,'none','stroke="#e8bbc1" stroke-width=".55" opacity=".26"')}
 ${p('M92 26Q79 33 81 46Q83 56 95 59Q86 67 74 61Q61 55 64 41Q68 23 84 24Q89 24 92 26Z','#281d3d','transform="translate(1 1.6)" opacity=".62"')}
 ${p('M92 26Q79 33 81 46Q83 56 95 59Q86 67 74 61Q61 55 64 41Q68 23 84 24Q89 24 92 26Z',grad('moon'))}
 ${p('M66 49Q67 30 83 27M70 54Q75 59 83 60','none','stroke="#ffeed0" opacity=".82" stroke-width=".68" '+line)}
 ${p('M109 41Q115 37 121 38M49 25Q53 23 58 23M151 56Q161 53 173 54','none','stroke="#d0a6c8" stroke-width=".65" opacity=".31" '+line)}

 <!-- Far silhouettes and their pale folded edges. -->
 ${p('M0 89L24 72L33 73L55 61L76 79L90 73L116 89L145 69L169 82L182 78L212 94L239 79L256 87L283 70L310 79L329 66L360 85V190H0Z',far)}
 ${p('M12 83L55 61L76 79L59 72L53 67L45 74L36 76ZM121 87L145 69L169 82L153 78L145 75ZM312 78L329 66L345 77L328 72Z','#ae88a1','opacity=".43"')}
 ${p('M0 100Q26 95 58 83Q75 81 108 97Q131 104 153 99Q173 92 192 98Q220 110 249 99Q286 86 310 91Q339 96 360 88V190H0Z',mid)}
 ${p('M0 107Q35 98 67 90Q94 92 119 104Q104 104 80 99Q54 93 0 115ZM199 105Q221 112 245 106Q281 94 312 98Q336 102 360 96L360 101Q340 109 311 103Q282 98 247 112Q227 119 199 105Z','#c49db2','opacity=".20"')}
 ${p('M0 117Q35 108 57 115Q86 127 113 120Q150 108 174 117Q205 130 229 120Q265 105 286 115Q319 124 360 109V430H0Z',grad('land'))}
 ${p('M0 117Q35 108 57 115Q86 127 113 120Q144 111 163 115M198 122Q211 126 226 121M279 112Q315 125 360 109','none','stroke="#817392" stroke-width=".95" opacity=".45" '+line)}

 <!-- Meadow terraces, with their undersides cut from darker stock. -->
 ${p('M0 149Q33 129 66 132Q102 131 129 154Q156 176 186 163Q216 150 246 153Q293 174 325 156L360 140V226Q332 238 290 207Q257 183 217 198Q180 215 152 205Q121 194 97 192Q50 182 0 210Z','#39344e')}
 ${p('M0 153Q36 136 66 136Q103 135 129 157Q157 180 190 167Q221 154 245 158Q293 179 326 161L360 146V174Q310 198 263 182Q235 172 207 183Q163 204 131 173Q101 148 63 150Q34 152 0 171Z','#51445f','opacity=".68"')}
 ${p('M0 205Q26 194 58 196Q91 196 116 219Q146 246 177 242Q200 240 221 224L246 237Q202 276 165 267Q136 262 112 247Q66 218 0 251Z','#3f3a57')}
 ${p('M0 223Q60 195 112 233Q140 254 165 254M9 237Q62 215 102 237','none','stroke="#86748f" stroke-width=".9" opacity=".32" '+line)}
 ${p('M266 208Q301 198 330 218L360 220V267Q329 252 299 243Q272 234 255 230Z','#42415d')}
 ${p('M281 214Q312 207 337 225L360 229M299 220Q319 218 336 232','none','stroke="#968099" stroke-width=".9" opacity=".30" '+line)}
 ${p('M0 285Q54 260 105 276Q149 293 186 286Q217 279 243 263L254 279Q220 311 191 314Q153 317 122 306Q65 287 0 324Z','#38364f')}
 ${p('M0 281Q54 254 102 272Q141 288 172 289Q138 292 108 284Q50 268 0 307ZM274 283Q314 267 360 266V282Q325 281 289 298Z','#484560')}
 ${p('M0 350Q56 326 97 328Q147 330 167 356Q183 378 210 373Q242 374 265 357L280 379Q235 414 187 413Q153 411 119 389Q72 367 0 398Z','#2b2a43')}
 ${p('M0 354Q48 335 86 334Q129 332 158 352Q176 369 192 373Q170 374 153 363Q115 344 88 344Q47 343 0 365ZM300 307Q333 291 360 300V339Q340 325 300 330Z','#393950')}
 ${p('M0 389Q43 366 92 381Q126 391 147 411Q158 420 180 430H0ZM278 403Q321 366 360 367V430H270Z','#25253d')}
 ${p('M1 395Q46 377 87 389M19 407Q53 393 83 401M302 397Q328 378 360 377','none','stroke="#7d6a85" opacity=".34" stroke-width="1" '+line)}
 <rect width="360" height="430" fill="${grad('paper')}" opacity=".68"/>

 <!-- The brook widens toward the viewer; offset cutout is the bank shadow. -->
 ${p(waterShape,'#231f37','transform="translate(0 3)" opacity=".72"')}
 ${p(waterShape,grad('water'),'stroke="#958ba9" stroke-width=".7" stroke-opacity=".43"')}
 ${p('M258 164Q269 179 270 191M259 209Q241 216 232 222M232 235Q235 244 252 250M261 256Q272 266 254 277M240 284Q222 294 227 306Q230 313 252 323M263 330Q295 348 282 369M278 377Q258 395 258 405M260 411Q264 417 274 421','none','stroke="#abc1cd" stroke-width="1.1" opacity=".46" '+line)}
 ${p('M265 183l5 1m-33 39 6-1m7 27 7 1m-4 25 7-2m-26 42 11 3m22 18 8 4m1 15 10 2m-39 41 12-3m-18 19 15-3m14 11 15 4','none','stroke="#c2ccd5" opacity=".29" stroke-width=".84" '+line)}

 <!-- Hilltop keep and lit little houses, away from the markers. -->
 ${p('M204 136Q218 125 230 122Q255 118 281 125L301 139Q283 150 255 150Q225 150 204 136Z','#282440','opacity=".68"')}
 ${p('M203 132Q221 122 235 120Q260 117 279 123L300 136Q280 144 255 144Q225 144 203 132Z','#61506e')}
 ${p('M205 132Q224 140 252 140Q281 141 297 136Q281 148 253 148Q222 146 205 132Z','#483a59')}
 ${p('M223 130L225 117L231 118L233 121L240 120L240 116L245 115L248 120L255 118L257 113L263 114L264 118L270 117L277 124L276 132L255 137L232 135Z','#947c98',outline)}
 ${tower(229,126,.83)+tower(265,122,.83)+tower(247,122,1.16,1)+tower(274,130,.61)}
 ${p('M233 130L233 124L238 124L238 127L243 127L243 123L248 123L248 127L253 126L253 122L258 122L258 126L265 124V132L254 137L236 135Z','#a4889c',outline)}
 ${p('M246 135V130Q248 126 252 130V136Z','#392c4d')}
 ${p('M246 79L245 72Q250 69 256 72Q253 74 249 74L246 76Z','#d18fa0')}
 ${p('M245 72L247 80','none','stroke="#ddab9f" stroke-width=".75" '+line)}
 ${pine(210,128,.39)+pine(286,132,.51,1)+pine(292,134,.33)}
 ${light(220,137,.60)+light(272,138,.58)}
 ${pine(15,210,.65)+pine(35,208,.50,1)+home(32,229,.75)+light(48,229,.68)}
 ${pine(95,270,.69)+pine(104,275,.56,1)+home(124,268,.78,1)+home(139,275,.51)+light(116,277,.70)+light(148,275,.60)}
 ${pine(321,178,.62)+pine(339,176,.87,1)+pine(349,182,.58)+home(323,189,.62)+light(337,190,.58)}

 <!-- Ground-hugging veils are atmospheric, not the level-seven cover. -->
 ${p('M0 124Q37 117 65 122T119 127Q103 131 77 128T0 130ZM137 149Q156 144 179 149T213 148Q200 154 181 153T137 149ZM270 157Q297 154 322 158Q342 160 360 155V160Q340 165 316 162Q284 159 270 157Z','#b9a4b8','opacity=".13"')}
 ${p('M4 273Q38 260 67 265Q52 267 36 272Q15 278 4 273ZM281 319Q302 309 331 313Q351 317 360 313V319Q341 322 322 318Q298 316 281 319Z','#aca3bd','opacity=".11"')}

 <!-- Framing boughs, paper rocks and amber points. -->
 ${pine(7,326,1.03)+pine(21,316,.80,1)+pine(30,321,.60)+pine(338,293,.76)+pine(352,295,1.01,1)+pine(359,313,1.27)}
 ${pine(13,422,1.34)+pine(35,426,1.08,1)+pine(51,432,.79)+pine(309,415,.89)+pine(342,404,1.32)+pine(358,420,1.54,1)}
 ${p('M97 415L104 408L112 409L117 415L108 419Z M317 397L325 391L331 394L332 400L324 402Z M15 344L22 339L30 344L28 349L19 349Z','#555068','stroke="#302840" stroke-width="1"')}
 ${p('M98 415L104 410L111 411M318 397L325 393L329 395M16 344L22 341L27 344','none','stroke="#8c7e95" opacity=".55" stroke-width=".75" '+line)}
 ${light(301,390,.78)+light(322,410,.63)+light(112,401,.70)+light(27,371,.62)}
 ${[[10,282],[47,216],[101,251],[152,264],[207,146],[302,184],[344,199],[314,344],[125,402],[102,427],[308,420]].map(([x,y],i)=>c(x,y,i%3===0?1.05:.65,'#f6c990',`opacity="${i%2?.45:.65}"`)).join('')}
 </svg>`;
}
