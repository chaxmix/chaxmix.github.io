/* Title card letters: tiny DT Random Display letters drop into the card and pile
   up. The pointer tosses them and they fall back exactly the way they dropped:
   one gravity, one drag, for everything. On phones, tilting turns gravity and a
   shake throws them. The card's .tags list falls in with them as pills. No libraries. */
(function(){
var G={"a":["M280 249C274 216 266 164 266 113C266 58 272 10 280 -24H188H180C222 -56 266 -103 266 -189C266 -270 216 -313 136 -313C30 -313 -36 -261 -146 -261C-202 -261 -192 -299 -184 -305L-192 -310C-280 -247 -314 -43 -154 -18C-44 1 86 -80 138 -107C178 -127 214 -131 222 -111C230 -91 202 -53 88 -32C-116 4 -280 46 -280 185C-280 262 -216 313 -120 313C54 313 142 169 174 2H184C172 78 146 170 106 249ZM54 141C28 116 80 58 108 31C130 11 150 -4 160 -11C144 101 84 167 54 141Z",561,626],"b":["M316 166C331 102 326 46 298 -16C256 -94 180 -132 92 -132C-1 -132 -78 -90 -125 -14C-168 52 -192 130 -211 218H-221L-141 -138C-125 -126 -105 -120 -83 -120C-36 -120 -5 -148 23 -192C44 -222 62 -240 78 -232C99 -224 83 -184 49 -140C71 -144 112 -144 147 -138C162 -168 176 -202 170 -236C163 -280 120 -314 74 -314C20 -314 -11 -286 -44 -240C-63 -212 -71 -202 -84 -202C-103 -202 -106 -228 -107 -250H-200L-324 300H-145C-116 162 -91 86 -56 32C-22 -22 25 -52 95 -52C172 -52 233 2 241 74C252 154 212 254 134 232C170 200 196 162 202 108C209 46 177 -8 119 -20C37 -36 -18 36 -21 118C-22 150 -16 184 -4 210C-31 218 -61 218 -96 218V300C-54 300 12 296 49 280C69 300 110 314 147 314C232 314 295 250 316 166ZM116 72C129 100 96 162 71 178C49 132 60 60 97 60C104 60 112 62 116 72Z",648,629],"c":["M212 218C158 300 15 262 15 151C15 90 66 40 132 40C192 40 252 88 251 161C249 240 188 310 62 310C-137 310 -318 171 -318 -44C-318 -233 -184 -310 -77 -310C50 -310 60 -193 113 -204C155 -208 113 -301 113 -301H296C341 -182 315 -75 213 -81C111 -88 71 -250 -8 -260C-88 -270 -132 -195 -132 -57C-132 145 -18 267 92 279C150 285 194 264 218 222Z",635,620],"d":["M176 -376C8 -326 192 104 202 300C200 302 198 302 196 302C168 72 74 -176 -172 -176C-270 -176 -354 -102 -354 2C-354 278 4 376 190 322H192C196 338 198 356 198 376H206C206 358 206 338 208 316C254 298 290 258 300 240L294 236C280 258 250 284 208 298C214 92 246 -222 354 -254ZM152 308C46 308 -16 248 -16 198C-16 172 0 154 28 154C80 154 158 212 188 304C176 306 164 308 152 308Z",707,751],"e":["M214 -10C38 -10 94 300 -18 300C-108 300 -138 140 -106 19C-134 11 -174 -6 -192 -19L-192 -23C-148 0 -80 22 4 22C130 22 236 -67 236 -162C236 -258 166 -316 56 -316C-68 -316 -278 -224 -278 26C-278 253 -120 325 -14 315C120 300 126 143 278 143ZM88 -153C52 -78 -76 -35 -182 -75L-180 -79C-108 -53 40 -81 86 -155Z",555,632],"f":["M305 -299C311 -283 296 -252 251 -254C197 -258 132 -317 46 -317C-53 -317 -83 -264 -130 -76H-228V-68H-132C-134 -62 -135 -55 -137 -49C-140 -36 -144 -23 -147 -11C-224 24 -288 78 -323 153C-358 229 -330 317 -241 317C-105 317 -120 135 -118 -13C-50 -39 33 -55 133 -55V-76H-115C-113 -100 -110 -122 -104 -140C-93 -175 -76 -197 -42 -197C53 -197 114 -69 233 -70C360 -71 354 -243 310 -301ZM117 -63C37 -63 -45 -51 -117 -23C-117 -39 -117 -54 -116 -68H117ZM-298 192C-314 186 -316 162 -303 136C-275 84 -225 36 -151 1C-201 167 -264 204 -298 192Z",676,634],"g":["M-41 -332C-165 -332 -279 -282 -279 -184C-279 -65 -136 -43 -62 -40V-36C-165 -19 -295 -20 -299 54C-302 93 -266 114 -221 109C-108 97 -74 -35 30 18C144 78 30 398 -81 362C-173 334 9 144 -71 33L-75 38C-75 126 -296 137 -310 249C-323 346 -203 385 -78 382C60 377 310 315 310 123C310 14 221 -40 116 -40C-23 -40 -144 54 -149 15C-154 -32 207 -20 207 -180C207 -208 199 -238 186 -258C233 -258 260 -284 271 -318C278 -350 261 -377 232 -381C205 -388 179 -371 174 -345C165 -299 221 -272 251 -302L253 -299C238 -270 194 -267 147 -293C98 -321 33 -332 -41 -332ZM-122 -182C-125 -253 -100 -312 -45 -315C14 -318 43 -253 47 -191C51 -133 43 -93 19 -67C4 -52 -14 -47 -32 -47C-85 -47 -115 -105 -122 -182Z",621,765],"h":["M-213 152C-118 -77 187 -90 124 -357H-89C-9 -107 -174 -51 -262 253L-249 258C-178 107 -72 4 -9 24C79 52 -79 272 61 340C141 379 246 342 262 330V319C115 352 321 45 172 -34C70 -88 -115 -10 -206 156Z",524,714],"i":["M33 -52C101 34 110 72 55 156C9 230 -46 294 -14 332L-17 336C-131 226 -116 170 -67 96C-22 30 20 -44 -39 -118C-45 -128 -80 -170 -80 -170C-135 -240 -87 -336 3 -336C65 -336 104 -290 104 -242C104 -190 61 -148 10 -148C-34 -148 -62 -178 -62 -178L-65 -172L-24 -122Z",208,671],"j":["M-236 -124C-237 -93 -216 -73 -189 -73C-163 -73 -144 -92 -144 -115C-144 -159 -198 -173 -219 -141L-221 -143C-214 -162 -179 -194 -140 -188C-108 -182 -96 -151 -127 -90C-143 -58 -181 -2 -213 48C-300 183 -233 307 -75 307C113 307 333 73 222 -307H-37C142 -90 45 307 -86 300C-118 298 -163 269 -34 68C-3 22 11 -9 14 -52C21 -147 -59 -195 -128 -198C-197 -202 -235 -159 -236 -124Z",503,614],"k":["M-221 -357C-482 167 99 -58 -289 343H-91C-147 131 -76 -92 66 -96C131 -98 177 -32 126 18C72 68 -95 79 -95 219C-95 316 8 374 102 353C243 322 258 155 136 46L126 57C192 112 231 241 146 261C50 280 -30 146 168 3C237 -47 281 -84 290 -144C300 -206 253 -274 158 -272C-60 -266 -138 4 -123 222H-135C-151 29 -101 -184 38 -357Z",582,714],"l":["M255 123C164 210 116 244 90 257C94 199 97 156 58 129C1 91 -75 136 -178 223L-183 218C-127 154 -89 107 -54 58C-3 43 42 24 83 -3C165 -56 226 -136 245 -217C261 -285 242 -342 195 -361C170 -370 129 -371 77 -323C42 -290 4 -237 -35 -166C-63 -115 -86 -74 -110 -37C-58 -47 2 -73 46 -109C65 -142 115 -229 152 -256C152 -236 141 -202 113 -163C86 -126 37 -89 -4 -66C-81 -23 -190 -9 -302 -21L-316 78C-272 82 -237 84 -197 81C-219 109 -250 143 -322 223L-181 357C-84 274 -35 234 -6 221C-11 272 -15 324 24 351C39 360 53 365 68 365C104 365 136 344 149 337C193 311 251 264 322 196Z",644,731],"m":["M319 187C306 159 270 153 247 166C224 178 216 208 228 230C249 264 305 255 310 212L316 214C317 233 310 256 296 267C256 297 203 263 208 197C216 89 324 -19 324 -153C324 -257 253 -316 169 -316C67 -316 9 -213 3 -30H-3C-9 -213 -67 -316 -169 -316C-253 -316 -324 -257 -324 -153C-324 -19 -216 89 -208 197C-203 263 -256 297 -296 267C-310 256 -317 233 -316 214L-310 212C-305 255 -249 264 -228 230C-216 208 -224 178 -247 166C-270 153 -306 159 -319 187C-333 216 -330 259 -292 292C-242 333 -86 334 -77 197C-67 59 -180 -60 -200 -174C-211 -243 -194 -299 -145 -299C-63 -299 -22 -152 -70 298H70C22 -152 63 -299 145 -299C194 -299 211 -243 200 -174C180 -60 67 59 77 197C86 334 242 333 292 292C330 259 333 216 319 187Z",653,632],"n":["M-195 -50C-143 -138 -72 -218 -111 -262C-155 -308 -243 -204 -317 -278V-14C-195 -14 -160 -232 -135 -212C-121 -200 -158 -134 -216 -54C-277 28 -334 126 -334 208C-334 272 -297 316 -239 316C-102 316 -17 188 -9 -64C-5 -212 40 -282 72 -274C149 -254 -35 60 -3 210C26 346 231 340 311 250L308 242C297 256 260 254 260 194C260 102 334 -54 334 -170C334 -266 270 -316 167 -316C-41 -316 -187 -46 -187 -46Z",668,631],"o":["M220 -214C232 -246 237 -278 237 -304H228C228 -284 222 -254 203 -231C152 -283 85 -315 15 -315C-56 -315 -94 -280 -94 -223C-94 -173 -43 -98 59 -98C138 -98 185 -142 210 -193C221 -176 229 -159 233 -141C257 -49 229 87 78 135C-112 194 -258 94 -271 -39C-276 -92 -249 -137 -216 -151L-213 -146C-287 -98 -255 27 -157 27C-101 27 -57 -17 -57 -76C-57 -129 -98 -180 -163 -180C-225 -180 -290 -140 -300 -24C-317 155 -177 315 9 315C194 315 301 180 301 13C301 -75 269 -155 220 -214ZM122 -197C9 -197 -49 -299 27 -299C88 -299 150 -265 191 -219C175 -206 153 -197 122 -197Z",602,630],"p":["M-43 60C146 34 298 -16 298 -158C298 -244 234 -308 120 -308C-55 -308 -142 -148 -177 32H-186C-170 -54 -146 -146 -101 -232C-166 -232 -230 -232 -295 -232V60H-183C-305 134 -305 246 -295 308H20C20 236 -14 166 -89 142C-145 126 -216 154 -227 132C-234 122 -234 84 -43 60ZM-46 -120C-19 -102 -39 -32 -144 32C-150 36 -156 40 -162 44C-143 -82 -77 -140 -46 -120Z",597,617],"q":["M170 -161C138 -61 84 67 22 32C-33 1 21 -161 170 -161L171 -350C73 -350 116 -156 -38 -228C-146 -281 -276 -233 -313 -123C-358 11 -283 165 -109 165C77 165 133 7 182 -135H192L33 350H171L325 -161Z",651,700],"r":["M139 65C209 51 250 -44 212 -114C155 -218 -5 -209 -64 -80C-119 36 -105 167 -46 307H-297C-207 189 -130 13 -109 -66C-94 -121 -87 -174 -109 -226L-119 -222C-91 -143 -134 -71 -216 -66C-286 -64 -336 -118 -336 -184C-336 -252 -284 -302 -216 -302C-106 -302 -55 -209 -94 -66H-85C-66 -157 6 -283 119 -304C232 -324 332 -261 336 -139C341 -1 234 74 121 79C42 81 -19 26 -19 -39C-19 -109 33 -154 92 -154C157 -154 203 -105 203 -48C203 2 176 45 139 56Z",672,615],"s":["M227 -196C227 -300 103 -344 13 -296C-71 -250 -122 -119 -238 -119V-101C-152 -101 36 -21 36 97C36 147 3 183 -41 183C-118 183 -155 62 -50 -8L-53 -13C-124 4 -236 75 -236 177C-236 247 -188 285 -132 282C-72 278 -38 220 -38 220C-29 254 14 315 94 315C176 315 238 261 238 171C238 12 -1 -108 -215 -108V-112C-111 -112 -52 -196 28 -196C67 -196 93 -173 101 -145C112 -111 93 -71 71 -61L74 -55C74 -55 227 -84 227 -196Z",476,630],"t":["M257 -157C70 -157 106 -266 148 -332H-48C-80 -195 -134 -167 -257 -167V-142H12V-152H-232V-157C-98 -162 -67 -225 -43 -308H-38C-61 -203 -2 -147 232 -149V-143C-2 -143 -242 -36 -242 151C-242 251 -171 332 -48 332C130 332 185 214 211 118L204 115C178 188 120 274 42 268C-23 263 -74 213 -61 125C-40 -20 106 -135 257 -135Z",514,664],"u":["M46 131C16 244 49 307 171 307H279V298C194 298 187 253 203 186L273 -110C284 -157 299 -253 274 -300H99C139 -180 -3 239 -73 227C-99 222 -96 183 -84 132L-14 -166C6 -250 -16 -306 -93 -314C-177 -323 -248 -272 -287 -228L-282 -222C-261 -242 -228 -265 -204 -257C-176 -248 -185 -200 -194 -164L-268 132C-298 254 -249 315 -167 315C-44 315 31 137 75 -6H82Z",575,630],"v":["M292 -306C332 12 147 308 -79 308C-199 308 -278 240 -278 136C-278 -62 25 -106 25 -294H20C-11 -222 -65 -184 -144 -210C-210 -230 -260 -236 -285 -190L-297 -196C-266 -274 -218 -318 -133 -294C-61 -274 -6 -272 12 -308H35C64 -216 50 -104 -36 14C-162 186 -143 286 -77 294C39 306 182 -2 99 -306Z",594,617],"w":["M64 -66C28 178 60 296 124 296C172 296 188 239 178 173C158 59 46 -59 54 -195C64 -331 224 -331 272 -288C310 -258 314 -214 300 -185C286 -157 250 -152 228 -164C204 -177 198 -205 210 -228C230 -263 284 -252 290 -210H296C298 -228 290 -255 276 -265C236 -296 184 -260 190 -197C196 -90 306 18 306 151C306 255 230 313 146 313C86 313 38 275 12 203C10 197 8 193 -0 193C-8 193 -10 197 -12 203C-38 275 -86 313 -146 313C-230 313 -306 255 -306 151C-306 18 -196 -90 -190 -197C-184 -260 -236 -296 -276 -265C-290 -255 -298 -228 -296 -210H-290C-284 -252 -230 -263 -210 -228C-198 -205 -204 -177 -228 -164C-250 -152 -286 -157 -300 -185C-314 -214 -310 -258 -272 -288C-224 -331 -64 -331 -54 -195C-46 -59 -158 59 -178 173C-188 239 -172 296 -124 296C-60 296 -28 177 -64 -66Z",615,626],"x":["M8 -30H4C57 -134 276 -70 310 -300C223 -300 141 -298 54 -298C56 -256 45 -178 -3 -46C-38 -140 -74 -316 -226 -316C-286 -316 -343 -272 -345 -202C-349 -94 -257 -30 -150 -22C-62 -14 -20 -44 -20 -44L-23 -50C-67 -36 -128 -76 -131 -120C-131 -142 -116 -158 -94 -158C-51 -154 -20 -66 -9 -30V-30V-28C-145 -12 -311 104 -295 300H-58C-58 162 -24 56 -4 -12L12 42C48 166 87 316 223 316C291 316 345 272 345 194C345 42 181 -40 8 -30ZM104 110C72 110 45 78 9 -16C10 -18 12 -18 14 -18C50 -20 82 -6 102 14C124 32 135 60 135 80C135 100 122 110 104 110ZM-77 280C-101 216 -109 28 -15 -10C-45 82 -65 182 -69 280Z",690,631],"y":["M210 64C158 276 10 367 -158 357C-258 351 -312 291 -312 239C-312 192 -280 161 -242 161C-208 161 -174 183 -174 225C-174 262 -198 288 -234 288C-266 288 -282 263 -282 263L-288 266C-278 306 -218 336 -166 336C-68 336 -38 284 26 122L106 -82H92C38 79 -6 191 -114 191C-184 191 -224 138 -198 36L-136 -216C-122 -270 -124 -320 -176 -323C-228 -326 -288 -264 -286 -219L-280 -218C-280 -218 -272 -248 -240 -255C-204 -265 -172 -248 -164 -210C-154 -175 -176 -140 -212 -131C-248 -121 -290 -150 -300 -188C-322 -294 -192 -382 -64 -351C0 -335 32 -289 16 -218L-42 36C-52 79 -54 111 -32 116C26 128 112 -216 140 -342L312 -340Z",623,715],"z":["M301 102C256 184 148 146 38 98L311 -258L272 -284C185 -146 30 -316 -101 -316C-230 -316 -283 -160 -303 -120L-289 -112C-222 -240 -128 -106 16 -88C147 -72 217 -182 277 -258L285 -252C285 -252 115 -32 19 90C-19 72 -99 30 -157 30C-236 30 -302 82 -312 158C-326 264 -259 312 -183 314C-132 316 -93 298 -56 262L-72 254C-106 284 -138 298 -183 298C-225 298 -270 276 -266 242C-263 218 -243 200 -207 200C-128 200 28 316 129 316C245 316 281 192 314 108Z",628,631]};
var KEYS=Object.keys(G), P={};
KEYS.forEach(function(k){P[k]=new Path2D(G[k][0]);});

/* ---- Motion knobs ---- */
var FALL=450,     // px/s a mid-sized letter levels off at
    LAG=.45,      // seconds to get there: gravity is FALL/LAG, and any toss fades at the same rate
    REACH=.17,    // how far around the pointer letters are moved, as a share of the card height
    GRIP=.35,     // how quickly letters near the pointer pick up its speed
    TOSS=.55,     // share of pointer speed that turns into an upward toss off the pile
    MAX=720,      // fastest a letter can be thrown, px/s
    RATE=.66,     // overall speed
    PILL=.12,     // how easily a pill is pushed compared with a letter: lower is heavier
    LEAN=.65,     // steepest a pill stays tipped, in radians, so its words are never sideways. Less on short cards
    STEP=1/60;

function TitleLetters(card,opts){
  opts=opts||{};
  var cv=document.createElement('canvas');cv.className='letters';cv.setAttribute('aria-hidden','true');
  card.insertBefore(cv,card.firstChild);
  var ctx=cv.getContext('2d'),W=0,H=0,dpr=1,bits=[],pills=[],r=10,running=false,last=0,acc=0,T=0,still=0,landed=0,seen=true,rate=opts.rate||RATE;
  var grav={x:0,y:1},ptr={x:0,y:0,px:0,py:0,vx:0,vy:0,on:false},pal,mids=[],tips=[],blends={};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Colored letters blend from their color at the bottom left to its brighter partner at the top right
  function fill(b,g){if(b.ci<5)return pal[b.ci];var i=(b.ci-5)%(pal.length-5),id=b.k+i;if(!blends[id]){var q=ctx.createLinearGradient(-g[1]/2,g[2]/2,g[1]/2,-g[2]/2);
    q.addColorStop(.2,pal[5+i]);if(mids[i])q.addColorStop(.6,mids[i]);if(tips[i])q.addColorStop(1,tips[i]);blends[id]=q;}return blends[id];}
  function colors(){var cs=getComputedStyle(card),v=function(n,d){return cs.getPropertyValue(n).trim()||d;};
    pal=[v('--pit-3','#e3e4e9'),v('--pit-1','#d5d7de'),v('--pit-1','#d5d7de'),v('--pit-2','#c3c6cf'),v('--pit-2','#c3c6cf')].concat(v('--pit-accents',v('--pit-accent','#f9b8a6')).split(',').map(trim));
    mids=v('--pit-mids','').split(',').map(trim);tips=v('--pit-tips','').split(',').map(trim);blends={};}
  function trim(s){return s.trim();}
  function size(){var b=card.getBoundingClientRect();W=card.clientWidth||b.width;H=card.clientHeight||b.height;dpr=Math.min(2,devicePixelRatio||1);
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);r=Math.max(6,Math.min(10.5,H*.026));}
  function make(){bits=[];var room=W*H*.125,taken=tags.reduce(function(a,t){return a+t.offsetWidth*t.offsetHeight;},0);
    var n=Math.min(opts.max||190,Math.round(Math.max(room*.35,room-taken*.6)/(Math.PI*r*r))); // the pills take up some of the pile
    for(var i=0;i<n;i++){var z=Math.pow(Math.random(),1.3),s=.62+z*.75; // z: 0 small and pale, 1 big
      bits.push({x:W*(.04+Math.random()*.92),y:-r*2-Math.random()*H*1.3,vx:0,vy:200,r:r*s,s:.8+z*.45,k:KEYS[(Math.random()*KEYS.length)|0],
        a:(Math.random()-.5)*1.2,va:0,w:Math.random()*6.283,ws:.7+Math.random()*.9,ci:Math.random()<(opts.color||.13)?5+((Math.random()*12)|0):Math.min(4,(z*5)|0),rest:0,air:1,inside:false});}
    bits.forEach(function(b){b.sx=b.x;b.sy=b.y;b.sa=b.a;});dropPills();}

  /* ---- Pills: each tag is a capsule (a spine of half-length L with radius r) that can tip and roll into place ---- */
  var list=card.querySelector('.tags'),tags=list?[].slice.call(list.children):[];
  if(list)list.classList.add('falling');
  function fit(p){p.w=p.el.offsetWidth;p.h=p.el.offsetHeight;p.r=p.h/2;p.L=Math.max(0,p.w/2-p.r);p.im=PILL;p.ii=3*PILL/(p.w*p.w/4+p.r*p.r);p.max=Math.min(LEAN,Math.asin(Math.min(1,H*.14/(2*p.L+1))));} // inverse mass and inertia
  function dropPills(){var u=Math.random(),o=tags.map(function(_,i){return i;}).sort(function(){return Math.random()-.5;});pills=[];
    o.forEach(function(k,i){var p={el:tags[k],vx:0,vy:200,a:(Math.random()-.5)*.5,va:0,rest:0,air:1,inside:false,lean:Math.random()<.5?-1:1};fit(p);
      p.x=p.sx=p.w/2+(u+i*.618)%1*Math.max(0,W-p.w);p.y=p.sy=-p.h-p.L*.3-i*H*.2;p.sa=p.a;pills.push(p);});}
  // Move and turn a pill by a push of size k along (nx,ny), applied at (ox,oy) from its center
  function push(p,ox,oy,nx,ny,k){p.x+=nx*k*p.im;p.y+=ny*k*p.im;p.a+=(ox*ny-oy*nx)*k*p.ii;}
  function give(p,ox,oy,nx,ny){var c=ox*ny-oy*nx;return p.im+c*c*p.ii;}
  // Note what is holding a pill up, and on which side, so it only comes to rest once it is balanced
  function prop(p,ox,oy){var t=ox*grav.y-oy*grav.x,m=p.L*.25;if(t<=m)p.lo=1;if(t>=-m)p.hi=1;}
  function onSpine(p,x,y){var c=Math.cos(p.a),s=Math.sin(p.a);return Math.max(-p.L,Math.min(p.L,(x-p.x)*c+(y-p.y)*s));}
  function pillLetter(p,b){var R=p.r+b.r*.92,dx=b.x-p.x,dy=b.y-p.y;if(Math.abs(dx)>R+p.L||Math.abs(dy)>R+p.L)return;
    var t=onSpine(p,b.x,b.y),ox=Math.cos(p.a)*t,oy=Math.sin(p.a)*t,ex=dx-ox,ey=dy-oy,d=Math.hypot(ex,ey);if(d>=R||d<.01)return;
    ex/=d;ey/=d;var s=Math.max(b.rest,p.rest),k=(R-d)*(.2+.4*s)/(1+give(p,ox,oy,ex,ey));
    b.x+=ex*k;b.y+=ey*k;push(p,ox,oy,-ex,-ey,k);
    var under=ex*grav.x+ey*grav.y;if(under>.25&&b.rest>.3)prop(p,ox,oy);else if(under<-.25&&p.rest>.3)b.hit=1;}
  function touch(p,tp,q,tq){var ax=Math.cos(p.a)*tp,ay=Math.sin(p.a)*tp,bx=Math.cos(q.a)*tq,by=Math.sin(q.a)*tq,
      ex=q.x+bx-p.x-ax,ey=q.y+by-p.y-ay,d=Math.hypot(ex,ey),R=p.r+q.r;if(d>=R||d<.01)return;
    ex/=d;ey/=d;var k=(R-d)*.5/(give(p,ax,ay,ex,ey)+give(q,bx,by,ex,ey));push(p,ax,ay,-ex,-ey,k);push(q,bx,by,ex,ey,k);
    var under=ex*grav.x+ey*grav.y;if(under>.25&&q.rest>.3)prop(p,ax,ay);else if(under<-.25&&p.rest>.3)prop(q,bx,by);}
  function pillPill(p,q){var R=p.r+q.r+p.L+q.L;if(Math.abs(q.x-p.x)>R||Math.abs(q.y-p.y)>R)return;
    [-1,1].forEach(function(e){touch(p,e*p.L,q,onSpine(q,p.x+Math.cos(p.a)*e*p.L,p.y+Math.sin(p.a)*e*p.L));
      touch(p,onSpine(p,q.x+Math.cos(q.a)*e*q.L,q.y+Math.sin(q.a)*e*q.L),q,e*q.L);});}
  function pillWalls(p){[-1,1].forEach(function(e){var ox=Math.cos(p.a)*p.L*e,oy=Math.sin(p.a)*p.L*e,
      side=function(nx,ny,gap){if(gap>=0)return;push(p,ox,oy,nx,ny,-gap*.7/give(p,ox,oy,nx,ny));if(nx*grav.x+ny*grav.y<-.2)prop(p,ox,oy);};
    side(1,0,p.x+ox-p.r);side(-1,0,W-p.r-p.x-ox);side(0,-1,H-p.r-2-p.y-oy);if(p.inside)side(0,1,p.y+oy-p.r);});}
  function pillsMove(dt,e,moving,ps,cap,R){pills.forEach(function(p){p.held=false;p.lo=p.hi=0;
      p.vx+=(grav.x*FALL*1.05-p.vx)*e;p.vy+=(grav.y*FALL*1.05-p.vy)*e;if(!p.inside&&p.vy<70)p.vy=70;
      p.va+=((-Math.sin(p.a)*1.6+p.lean*.12+p.vx*.0015)*p.air-p.va)*.06*p.air; // in the air they swing back toward level, so the words stay readable
      if(moving&&p.inside){var t=onSpine(p,ptr.x,ptr.y),ox=Math.cos(p.a)*t,oy=Math.sin(p.a)*t,dx=p.x+ox-ptr.x,dy=p.y+oy-ptr.y,d=Math.hypot(dx,dy),reach=R*.8+p.r;
        if(d<reach){var w=1-d/reach;w=w*w*(3-2*w);p.held=true;var g=w*GRIP*.7,ax=(ptr.vx*cap*.85-p.vx)*g,ay=(ptr.vy*cap*.85-p.vy)*g;
          p.vx+=ax;p.vy+=ay;p.va+=(ox*ay-oy*ax)*3/(p.w*p.w/4)*.35;
          throwUp(p,(dx>0?1:-1)*ps*cap*.05*w,ps*cap*TOSS*w*(.18+.4*p.rest));}}
      p.va=Math.max(-5,Math.min(5,p.va));p.sx=p.x;p.sy=p.y;p.sa=p.a;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;
      var x=Math.abs(p.a)-p.max;if(x>0)p.a-=(p.a>0?1:-1)*x*.15;});}
  function pillsSettle(dt){var most=0;pills.forEach(function(p){if(p.y>=p.r)p.inside=true;
      var mx=p.x-p.sx,my=p.y-p.sy,ma=p.a-p.sa,mv=Math.hypot(mx,my),tip=Math.abs(ma)*(p.L+p.r),ov=Math.hypot(p.vx,p.vy),nv=mv/dt,f=nv>ov&&nv>0?ov/nv:1,on=p.lo||p.hi,set=p.lo&&p.hi&&Math.abs(p.a)<p.max+.08;
      if(!p.held){var k=on?.8:1;p.vx=mx/dt*f*k;p.vy=my/dt*f*k;p.va=ma/dt*(on?.86:1);}
      if(set&&!p.held&&p.inside&&mv<.45&&tip<.45){p.x=p.sx;p.y=p.sy;p.a=p.sa;p.vx=p.vy=p.va=0;mv=tip=0;}
      p.rest+=((set&&!p.held?1:0)-p.rest)*(set?.15:.08);p.air+=((on?0:1)-p.air)*.08;most=Math.max(most,mv,tip);});return most;}
  function drawPills(q){pills.forEach(function(p){p.el.style.transform='translate('+(p.sx+(p.x-p.sx)*q-p.w/2).toFixed(2)+'px,'+(p.sy+(p.y-p.sy)*q-p.h/2).toFixed(2)+'px) rotate('+(p.sa+(p.a-p.sa)*q).toFixed(4)+'rad)';});}

  // Throw a letter; it can never leave faster than MAX.
  function toss(b,vx,vy){b.vx+=vx;b.vy+=vy;var m=Math.hypot(b.vx,b.vy);if(m>MAX){b.vx*=MAX/m;b.vy*=MAX/m;}b.rest=0;}
  // Upward here means against gravity, so it still works with the phone tilted.
  function throwUp(b,side,up){toss(b,-grav.x*up+grav.y*side,-grav.y*up-grav.x*side);}

  function step(dt){
    var i,j,b,c,n=bits.length,e=1-Math.exp(-dt/LAG),most=0,R=Math.max(30,H*REACH),core=R*.5,moving=false;T+=dt;
    if(ptr.on){var pvx=(ptr.x-ptr.px)/dt,pvy=(ptr.y-ptr.py)/dt;
      ptr.vx+=(pvx-ptr.vx)*.4;ptr.vy+=(pvy-ptr.vy)*.4;var ps=Math.hypot(ptr.vx,ptr.vy),cap=ps>MAX?MAX/ps:1;moving=ps>12;}
    for(i=0;i<n;i++){b=bits[i];b.held=false;
      var fall=FALL*b.s,sway=Math.sin(T*b.ws*1.7+b.w)*12*b.air;
      b.vx+=(grav.x*fall+grav.y*sway-b.vx)*e;b.vy+=(grav.y*fall-grav.x*sway-b.vy)*e;
      if(!b.inside&&b.vy<70)b.vy=70; // still above the card: always come in, whatever the tilt
      if(moving&&b.inside){
        // distance to the path the pointer took this frame, so fast sweeps don't skip letters
        var sx=ptr.x-ptr.px,sy=ptr.y-ptr.py,L=sx*sx+sy*sy,q=L?Math.max(0,Math.min(1,((b.x-ptr.px)*sx+(b.y-ptr.py)*sy)/L)):0;
        var dx=b.x-ptr.px-sx*q,dy=b.y-ptr.py-sy*q,d=Math.hypot(dx,dy),reach=R+b.r;
        if(d<reach){var w=1-d/reach;w=w*w*(3-2*w);b.held=true;var g=w*GRIP,pile=b.rest;
          b.vx+=(ptr.vx*cap*.85-b.vx)*g;b.vy+=(ptr.vy*cap*.85-b.vy)*g;
          throwUp(b,(dx>0?1:-1)*ps*cap*.08*w,ps*cap*TOSS*w*(.22+.5*pile));}}
      b.sx=b.x;b.sy=b.y;b.sa=b.a;b.x+=b.vx*dt;b.y+=b.vy*dt;b.hit=0;}
    pillsMove(dt,e,moving,ps||0,cap||1,R);
    for(var it=0;it<3;it++){
      for(i=0;i<pills.length;i++){for(j=i+1;j<pills.length;j++)pillPill(pills[i],pills[j]);for(j=0;j<n;j++)pillLetter(pills[i],bits[j]);pillWalls(pills[i]);}
      for(i=0;i<n;i++){b=bits[i];
        for(j=i+1;j<n;j++){c=bits[j];var m=(b.r+c.r)*.92,ex=c.x-b.x,ey=c.y-b.y;if(ex>m||ex<-m||ey>m||ey<-m)continue;
          var d2=ex*ex+ey*ey;if(d2>=m*m||d2<1e-6)continue;
          var s=Math.max(b.rest,c.rest),dd=Math.sqrt(d2),o=(m-dd)/dd*(.08+.34*s);b.x-=ex*o;b.y-=ey*o;c.x+=ex*o;c.y+=ey*o;
          // only a settled letter underneath counts as support, so nothing can hang in the air
          if(s>.3){var under=(ex*grav.x+ey*grav.y)/dd;if(under>.25&&c.rest>.3)b.hit=1;else if(under<-.25&&b.rest>.3)c.hit=1;}}
        if(ptr.on&&b.inside){var qx=b.x-ptr.x,qy=b.y-ptr.y,qd=Math.hypot(qx,qy),qm=core+b.r;
          if(moving&&qd<qm&&qd>.01){qd=(qm-qd)/qd*.08;b.x+=qx*qd;b.y+=qy*qd;}}
        if(b.x<b.r){b.x=b.r;if(grav.x<-.35)b.hit=1;}else if(b.x>W-b.r){b.x=W-b.r;if(grav.x>.35)b.hit=1;}
        if(b.y>H-b.r-2){b.y=H-b.r-2;if(grav.y>.2)b.hit=1;}else if(b.inside&&b.y<b.r){b.y=b.r;if(grav.y<-.2)b.hit=1;}}}
    for(i=0;i<n;i++){b=bits[i];if(b.y>=b.r)b.inside=true;
      var mx=b.x-b.sx,my=b.y-b.sy,mv=Math.hypot(mx,my);
      // landing: keep only the speed the letter really moved at, never more than it had
      var ov=Math.hypot(b.vx,b.vy),nv=mv/dt,f=nv>ov&&nv>0?ov/nv:1;
      if(b.held){}else if(b.hit){b.vx=mx/dt*f*.8;b.vy=my/dt*f*.8;}else{b.vx+=(mx/dt*f-b.vx)*.3;b.vy+=(my/dt*f-b.vy)*.3;}
      if(b.hit&&!b.held&&b.inside&&mv<.45){b.x=b.sx;b.y=b.sy;b.vx=b.vy=0;mv=0;}
      b.rest+=((b.hit&&!b.held?1:0)-b.rest)*(b.hit?.15:.08);b.air+=((b.rest>.5?0:1)-b.air)*.08;
      // letters stay flat; they only lean a little as they move sideways
      b.va+=(b.vx*.012*b.air-b.va)*.1;b.a+=b.va*dt;
      if(mv>most)most=mv;if(b.air>.02&&most<.05)most=.05;}
    most=Math.max(most,pillsSettle(dt));
    ptr.px=ptr.x;ptr.py=ptr.y;
    // stop once nothing moves, or once a landed pile has only been jostling in place for a few seconds
    landed=(!moving&&most<1.5&&bits.concat(pills).every(function(b){return b.rest>.3||b.air<.5;}))?landed+1:0;
    still=((most<.04||landed>240)&&!moving)?still+1:0;
  }
  // q: how far between the last two steps to draw, so slower speeds stay smooth
  function draw(q){if(q==null)q=1;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
    for(var i=0;i<bits.length;i++){var b=bits[i];if(b.y<-b.r*2)continue;
      var g=G[b.k],s=2*b.r/Math.max(g[1],g[2])*dpr,an=b.sa+(b.a-b.sa)*q,ca=Math.cos(an)*s,sa=Math.sin(an)*s;
      ctx.setTransform(ca,sa,-sa,ca,dpr*(b.sx+(b.x-b.sx)*q),dpr*(b.sy+(b.y-b.sy)*q));
      ctx.globalAlpha=.6+.4*b.air;ctx.fillStyle=fill(b,g);ctx.fill(P[b.k]);} // settled letters sit quieter behind the pills
    ctx.globalAlpha=1;drawPills(q);}
  function loop(t){if(!running)return;acc+=Math.min(.05,last?(t-last)/1000:STEP)*rate;last=t;
    var s=0;while(acc>=STEP&&s<5){step(STEP);acc-=STEP;s++;}if(s===5)acc=0;
    if(still>50){draw();running=false;return;}draw(acc/STEP);requestAnimationFrame(loop);}
  function start(){if(running||reduce||!seen||document.hidden)return;running=true;last=0;acc=0;still=0;landed=0;requestAnimationFrame(loop);}
  function begin(){make();start();if(reduce){for(var k=0;k<900;k++)step(STEP);draw();}}
  function shake(p){bits.concat(pills).forEach(function(b){if(b.inside)throwUp(b,(Math.random()-.5)*560*p,(.35+Math.random()*.65)*MAX*1.4*p);});start();}

  /* ---- Pointer ---- */
  function local(e){var b=card.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};}
  function enter(p){ptr.x=ptr.px=p.x;ptr.y=ptr.py=p.y;ptr.vx=ptr.vy=0;ptr.on=true;}
  function off(){ptr.on=false;}
  card.addEventListener('pointermove',function(e){var p=local(e);if(!ptr.on)enter(p);ptr.x=p.x;ptr.y=p.y;start();});
  card.addEventListener('pointerleave',off);card.addEventListener('pointercancel',off);
  card.addEventListener('pointerdown',function(e){var p=local(e),R=H*.32;enter(p);
    bits.concat(pills).forEach(function(b){var dx=b.x-p.x,d=Math.hypot(dx,b.y-p.y);if(d<R&&b.inside){d=1-d/R;throwUp(b,dx/R*300,620*d);}});start();}); // a press pops nearby letters up
  card.addEventListener('pointerup',function(e){if(e.pointerType==='touch')off();});

  /* ---- Phone: tilt turns gravity, a shake throws ---- */
  function onTilt(e){if(e.beta==null)return;var ang=(screen.orientation&&screen.orientation.angle)||window.orientation||0,q=Math.PI/180;
    var bx=Math.sin((e.gamma||0)*q)*Math.cos((e.beta||0)*q),by=Math.sin((e.beta||0)*q),x=bx,y=by;
    if(ang==90){x=by;y=-bx;}else if(ang==-90||ang==270){x=-by;y=bx;}else if(ang==180){x=-bx;y=-by;}
    var m=Math.hypot(x,y);if(m>.5){x/=m;y/=m;}else{x*=2;y*=2;}
    var dx=x-grav.x,dy=y-grav.y;grav.x+=dx*.2;grav.y+=dy*.2;
    if(Math.hypot(dx,dy)>.08){bits.concat(pills).forEach(function(b){b.rest*=.9;});start();}}
  var lastShake=0;
  function onShake(e){var a=e.acceleration;if(!a||a.x==null)return;var m=Math.hypot(a.x,a.y),t=Date.now();
    if(m>7&&t-lastShake>350){lastShake=t;shake(Math.min(1,m/22));}}
  function listen(){addEventListener('deviceorientation',onTilt);addEventListener('devicemotion',onShake);}
  var DO=window.DeviceOrientationEvent,coarse=matchMedia('(pointer: coarse)').matches,ask=DO&&coarse&&typeof DO.requestPermission==='function';
  if(!reduce&&DO){
    // iPhone only reports motion after a tap and an OK, so ask on the first tap on the pile.
    // Taps above it, and later ones, open About (home.js)
    var lede=card.querySelector('.lede');
    if(ask)card.addEventListener('click',function tap(e){if(e.target.closest('a')||(lede&&e.clientY<lede.getBoundingClientRect().bottom))return;
      e.preventDefault();card.removeEventListener('click',tap);
      DO.requestPermission().then(function(s){if(s==='granted')listen();}).catch(function(){});});
    else if(coarse)listen();}

  new ResizeObserver(function(){var w=W,h=H;if(Math.abs(card.clientWidth-w)<1&&Math.abs(card.clientHeight-h)<1)return;size();
    pills.forEach(fit);bits.concat(pills).forEach(function(b){b.x*=W/w;b.y*=H/h;b.sx=b.x;b.sy=b.y;b.rest=0;});if(reduce)begin();else{draw();start();}}).observe(card);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;seen?start():running=false;}).observe(card);
  document.addEventListener('visibilitychange',function(){document.hidden?running=false:start();});
  new MutationObserver(function(){setTimeout(function(){colors();draw();},30);}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  colors();size();begin();
  if(document.fonts&&tags.length)document.fonts.ready.then(function(){pills.forEach(fit);if(reduce)begin();else start();}); // tag widths change once the font loads
  return {again:begin,recolor:function(){colors();draw();},shake:function(){shake(1);},rate:function(v){rate=v;start();},
    step:function(n){while(n--)step(STEP);draw();},info:function(){return {still:still,top:Math.min.apply(0,bits.map(function(b){return b.y;})),
      speed:Math.max.apply(0,bits.map(function(b){return Math.hypot(b.vx,b.vy);})),pills:pills.map(function(p){return {t:p.el.textContent,x:p.x,y:p.y,a:p.a,top:p.y-Math.abs(Math.sin(p.a))*p.L-p.r,rest:p.rest};}),n:bits.length,air:bits.filter(function(b){return b.air>.5;}).length,bad:bits.some(function(b){return !(b.x>=0&&b.x<=W&&b.y<=H);})};}};
}
var card=document.querySelector('.t-intro');if(card)TitleLetters(card,{color:.6});
})();
