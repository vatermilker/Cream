
// Creamer awards: real 3D medals (three.js). Chrome rim, recessed enamel dial, cast chrome emblems, metaball slime.
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { Font } from 'three/addons/loaders/FontLoader.js';

const FONT = new Font({"glyphs":{"0":{"ha":400,"x_min":33,"x_max":367,"o":"m 200 -10 q 76 36 119 -10 q 33 166 33 82 l 33 166 l 33 534 q 76 664 33 618 q 200 710 119 710 l 200 710 q 324 664 281 710 q 367 534 367 618 l 367 534 l 367 166 q 324 36 367 82 q 200 -10 281 -10 l 200 -10 m 200 90 q 257 159 257 90 l 257 159 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 159 q 200 90 143 90 l 200 90 "},"1":{"ha":400,"x_min":80,"x_max":305,"o":"m 195 0 l 195 534 l 80 534 l 80 612 q 156 620 127 612 q 201 647 184 628 q 231 700 218 665 l 231 700 l 305 700 l 305 0 l 195 0 "},"2":{"ha":400,"x_min":39,"x_max":367,"o":"m 39 0 l 39 76 q 63 205 39 151 q 149 323 87 258 l 149 323 q 234 434 210 388 q 257 530 257 480 l 257 530 q 243 593 257 575 q 200 610 228 610 l 200 610 q 143 541 143 610 l 143 541 l 143 466 l 39 466 l 39 534 q 81 665 39 619 q 203 710 123 710 l 203 710 q 325 665 283 710 q 367 534 367 619 l 367 534 q 337 409 367 470 q 231 269 306 348 l 231 269 q 165 185 182 217 q 148 115 148 152 l 148 115 l 148 100 l 357 100 l 357 0 l 39 0 "},"3":{"ha":400,"x_min":33,"x_max":361,"o":"m 197 -10 q 75 35 116 -10 q 33 164 33 80 l 33 164 l 33 221 l 137 221 l 137 159 q 194 90 137 90 l 194 90 q 237 108 222 90 q 251 169 251 125 l 251 169 l 251 226 q 234 295 251 274 q 179 315 217 315 l 179 315 l 142 315 l 142 415 l 182 415 q 232 432 215 415 q 248 489 248 449 l 248 489 l 248 540 q 233 593 248 576 q 193 610 218 610 l 193 610 q 140 545 140 610 l 140 545 l 140 499 l 36 499 l 36 536 q 78 665 36 620 q 197 710 119 710 l 197 710 q 317 666 276 710 q 358 537 358 621 l 358 537 l 358 512 q 339 421 358 455 q 280 371 320 386 l 280 371 l 280 369 q 342 317 323 353 q 361 225 361 281 l 361 225 l 361 163 q 320 35 361 79 q 197 -10 278 -10 l 197 -10 "},"4":{"ha":400,"x_min":15,"x_max":387,"o":"m 225 0 l 225 127 l 15 127 l 15 227 l 215 700 l 335 700 l 335 227 l 387 227 l 387 127 l 335 127 l 335 0 l 225 0 m 115 227 l 225 227 l 225 500 l 223 500 l 115 227 "},"5":{"ha":400,"x_min":38,"x_max":366,"o":"m 202 -10 q 80 36 122 -10 q 38 166 38 81 l 38 166 l 38 221 l 142 221 l 142 158 q 199 90 142 90 l 199 90 q 256 158 256 90 l 256 158 l 256 315 q 199 384 256 384 l 199 384 q 142 315 142 384 l 142 315 l 142 309 l 38 309 l 58 700 l 348 700 l 348 600 l 156 600 l 147 433 l 149 433 q 244 484 180 484 l 244 484 q 335 443 304 484 q 366 324 366 402 l 366 324 l 366 166 q 324 36 366 81 q 202 -10 282 -10 l 202 -10 "},"6":{"ha":400,"x_min":36,"x_max":370,"o":"m 203 -10 q 79 36 122 -10 q 36 166 36 82 l 36 166 l 36 528 q 204 710 36 710 l 204 710 q 326 665 284 710 q 368 534 368 619 l 368 534 l 368 521 l 264 521 l 264 541 q 207 610 264 610 l 207 610 q 161 591 176 610 q 146 524 146 572 l 146 524 l 146 390 l 148 390 q 248 451 177 451 l 248 451 q 339 410 308 451 q 370 291 370 369 l 370 291 l 370 166 q 327 36 370 82 q 203 -10 284 -10 l 203 -10 m 203 90 q 260 158 260 90 l 260 158 l 260 282 q 203 351 260 351 l 203 351 q 146 282 146 351 l 146 282 l 146 158 q 203 90 146 90 l 203 90 "},"7":{"ha":400,"x_min":34,"x_max":364,"o":"m 80 0 l 256 600 l 34 600 l 34 700 l 364 700 l 364 604 l 192 0 l 80 0 "},"8":{"ha":400,"x_min":28,"x_max":372,"o":"m 200 -10 q 73 35 117 -10 q 28 163 28 79 l 28 163 l 28 225 q 45 313 28 277 q 100 368 62 348 l 100 368 l 100 370 q 49 423 65 389 q 32 508 32 456 l 32 508 l 32 537 q 76 666 32 621 q 200 710 119 710 l 200 710 q 325 666 281 710 q 368 537 368 621 l 368 537 l 368 508 q 300 370 368 408 l 300 370 l 300 368 q 355 313 338 348 q 372 225 372 277 l 372 225 l 372 163 q 328 35 372 79 q 200 -10 283 -10 l 200 -10 m 200 415 q 258 485 258 415 l 258 485 l 258 540 q 200 610 258 610 l 200 610 q 142 540 142 610 l 142 540 l 142 485 q 200 415 142 415 l 200 415 m 200 90 q 262 169 262 90 l 262 169 l 262 236 q 200 315 262 315 l 200 315 q 138 236 138 315 l 138 236 l 138 169 q 200 90 138 90 l 200 90 "},"9":{"ha":400,"x_min":30,"x_max":364,"o":"m 196 -10 q 74 36 116 -10 q 32 166 32 81 l 32 166 l 32 179 l 136 179 l 136 159 q 193 90 136 90 l 193 90 q 239 109 224 90 q 254 176 254 128 l 254 176 l 254 310 l 252 310 q 152 249 223 249 l 152 249 q 61 290 92 249 q 30 409 30 331 l 30 409 l 30 534 q 73 664 30 618 q 197 710 116 710 l 197 710 q 321 664 278 710 q 364 534 364 618 l 364 534 l 364 172 q 196 -10 364 -10 l 196 -10 m 197 349 q 254 418 254 349 l 254 418 l 254 542 q 197 610 254 610 l 197 610 q 140 542 140 610 l 140 542 l 140 418 q 197 349 140 349 l 197 349 "},"A":{"ha":401,"x_min":12,"x_max":389,"o":"m 12 0 l 126 700 l 275 700 l 389 0 l 279 0 l 259 139 l 259 137 l 134 137 l 114 0 l 12 0 m 147 232 l 246 232 l 197 578 l 195 578 l 147 232 "},"B":{"ha":404,"x_min":41,"x_max":381,"o":"m 41 0 l 41 700 l 207 700 q 331 661 292 700 q 370 539 370 621 l 370 539 l 370 511 q 353 423 370 457 q 299 374 335 389 l 299 374 l 299 372 q 381 226 381 344 l 381 226 l 381 166 q 339 43 381 85 q 214 0 296 0 l 214 0 l 41 0 m 151 415 l 194 415 q 244 432 227 415 q 260 489 260 449 l 260 489 l 260 528 q 247 583 260 566 q 204 600 233 600 l 204 600 l 151 600 l 151 415 m 151 100 l 214 100 q 257 116 243 100 q 271 169 271 131 l 271 169 l 271 230 q 255 297 271 278 q 200 315 238 315 l 200 315 l 151 315 l 151 100 "},"C":{"ha":383,"x_min":34,"x_max":358,"o":"m 196 -10 q 76 35 117 -10 q 34 162 34 80 l 34 162 l 34 538 q 76 665 34 620 q 196 710 117 710 l 196 710 q 317 665 275 710 q 358 538 358 620 l 358 538 l 358 464 l 254 464 l 254 545 q 199 610 254 610 l 199 610 q 144 545 144 610 l 144 545 l 144 154 q 199 90 144 90 l 199 90 q 254 154 254 90 l 254 154 l 254 261 l 358 261 l 358 162 q 317 35 358 80 q 196 -10 275 -10 l 196 -10 "},"D":{"ha":406,"x_min":41,"x_max":373,"o":"m 41 0 l 41 700 l 209 700 q 332 656 291 700 q 373 527 373 612 l 373 527 l 373 173 q 332 44 373 88 q 209 0 291 0 l 209 0 l 41 0 m 151 100 l 207 100 q 249 116 234 100 q 263 168 263 132 l 263 168 l 263 532 q 249 584 263 568 q 207 600 234 600 l 207 600 l 151 600 l 151 100 "},"E":{"ha":363,"x_min":41,"x_max":341,"o":"m 41 0 l 41 700 l 341 700 l 341 600 l 151 600 l 151 415 l 302 415 l 302 315 l 151 315 l 151 100 l 341 100 l 341 0 l 41 0 "},"F":{"ha":344,"x_min":41,"x_max":332,"o":"m 41 0 l 41 700 l 332 700 l 332 600 l 151 600 l 151 405 l 293 405 l 293 305 l 151 305 l 151 0 l 41 0 "},"G":{"ha":391,"x_min":33,"x_max":361,"o":"m 197 -10 q 75 36 117 -10 q 33 166 33 81 l 33 166 l 33 534 q 75 665 33 619 q 197 710 117 710 l 197 710 q 319 665 277 710 q 361 534 361 619 l 361 534 l 361 474 l 257 474 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 158 q 200 90 143 90 l 200 90 q 257 158 257 90 l 257 158 l 257 295 l 202 295 l 202 395 l 361 395 l 361 166 q 319 36 361 81 q 197 -10 277 -10 l 197 -10 "},"H":{"ha":420,"x_min":41,"x_max":379,"o":"m 41 0 l 41 700 l 151 700 l 151 415 l 269 415 l 269 700 l 379 700 l 379 0 l 269 0 l 269 315 l 151 315 l 151 0 l 41 0 "},"I":{"ha":192,"x_min":41,"x_max":151,"o":"m 41 0 l 41 700 l 151 700 l 151 0 l 41 0 "},"J":{"ha":265,"x_min":16,"x_max":227,"o":"m 67 -4 q 16 0 37 -4 l 16 0 l 16 100 q 52 96 32 96 l 52 96 q 101 113 85 96 q 117 163 117 129 l 117 163 l 117 700 l 227 700 l 227 166 q 188 38 227 80 q 67 -4 148 -4 l 67 -4 "},"K":{"ha":414,"x_min":41,"x_max":403,"o":"m 41 0 l 41 700 l 151 700 l 151 405 l 291 700 l 401 700 l 270 443 l 403 0 l 288 0 l 195 312 l 151 223 l 151 0 l 41 0 "},"L":{"ha":344,"x_min":41,"x_max":332,"o":"m 41 0 l 41 700 l 151 700 l 151 100 l 332 100 l 332 0 l 41 0 "},"M":{"ha":538,"x_min":41,"x_max":497,"o":"m 41 0 l 41 700 l 198 700 l 268 199 l 270 199 l 340 700 l 497 700 l 497 0 l 393 0 l 393 530 l 391 530 l 311 0 l 219 0 l 139 530 l 137 530 l 137 0 l 41 0 "},"N":{"ha":427,"x_min":41,"x_max":386,"o":"m 41 0 l 41 700 l 179 700 l 286 281 l 288 281 l 288 700 l 386 700 l 386 0 l 273 0 l 141 511 l 139 511 l 139 0 l 41 0 "},"O":{"ha":400,"x_min":33,"x_max":367,"o":"m 200 -10 q 76 36 119 -10 q 33 166 33 82 l 33 166 l 33 534 q 76 664 33 618 q 200 710 119 710 l 200 710 q 324 664 281 710 q 367 534 367 618 l 367 534 l 367 166 q 324 36 367 82 q 200 -10 281 -10 l 200 -10 m 200 90 q 257 159 257 90 l 257 159 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 159 q 200 90 143 90 l 200 90 "},"P":{"ha":386,"x_min":41,"x_max":367,"o":"m 41 0 l 41 700 l 203 700 q 326 656 285 700 q 367 527 367 612 l 367 527 l 367 458 q 326 329 367 373 q 203 285 285 285 l 203 285 l 151 285 l 151 0 l 41 0 m 151 385 l 203 385 q 244 400 230 385 q 257 451 257 415 l 257 451 l 257 534 q 244 585 257 570 q 203 600 230 600 l 203 600 l 151 600 l 151 385 "},"Q":{"ha":400,"x_min":33,"x_max":394,"o":"m 365 -65 q 273 2 290 -65 l 273 2 q 200 -10 242 -10 l 200 -10 q 76 36 119 -10 q 33 166 33 82 l 33 166 l 33 534 q 76 664 33 618 q 200 710 119 710 l 200 710 q 324 664 281 710 q 367 534 367 618 l 367 534 l 367 166 q 336 51 367 96 l 336 51 q 351 38 342 41 q 377 35 360 35 l 377 35 l 394 35 l 394 -65 l 365 -65 m 200 90 q 257 159 257 90 l 257 159 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 159 q 200 90 143 90 l 200 90 "},"R":{"ha":403,"x_min":41,"x_max":380,"o":"m 41 0 l 41 700 l 204 700 q 328 661 289 700 q 367 539 367 621 l 367 539 l 367 496 q 295 358 367 387 l 295 358 l 295 356 q 352 307 335 344 q 368 208 368 270 l 368 208 l 368 85 q 370 37 368 55 q 380 0 372 18 l 380 0 l 268 0 q 260 32 262 17 q 258 86 258 47 l 258 86 l 258 214 q 243 281 258 262 q 189 300 227 300 l 189 300 l 151 300 l 151 0 l 41 0 m 151 400 l 191 400 q 241 417 224 400 q 257 474 257 434 l 257 474 l 257 528 q 244 583 257 566 q 201 600 230 600 l 201 600 l 151 600 l 151 400 "},"S":{"ha":372,"x_min":22,"x_max":350,"o":"m 184 -10 q 63 36 104 -10 q 22 166 22 81 l 22 166 l 22 206 l 126 206 l 126 158 q 183 90 126 90 l 183 90 q 226 107 211 90 q 240 160 240 123 l 240 160 q 220 238 240 204 q 146 318 200 271 l 146 318 q 51 427 78 378 q 24 536 24 475 l 24 536 q 66 665 24 619 q 188 710 108 710 l 188 710 q 308 665 267 710 q 348 534 348 619 l 348 534 l 348 505 l 244 505 l 244 541 q 230 594 244 577 q 189 610 216 610 l 189 610 q 134 543 134 610 l 134 543 q 155 472 134 505 q 229 392 175 439 l 229 392 q 324 283 298 332 q 350 168 350 234 l 350 168 q 308 36 350 82 q 184 -10 265 -10 l 184 -10 "},"T":{"ha":364,"x_min":12,"x_max":352,"o":"m 127 0 l 127 600 l 12 600 l 12 700 l 352 700 l 352 600 l 237 600 l 237 0 l 127 0 "},"U":{"ha":402,"x_min":37,"x_max":365,"o":"m 201 -10 q 79 36 121 -10 q 37 166 37 81 l 37 166 l 37 700 l 147 700 l 147 158 q 162 106 147 122 q 203 90 176 90 l 203 90 q 245 106 230 90 q 259 158 259 122 l 259 158 l 259 700 l 365 700 l 365 166 q 323 36 365 81 q 201 -10 281 -10 l 201 -10 "},"V":{"ha":382,"x_min":12,"x_max":370,"o":"m 118 0 l 12 700 l 123 700 l 195 157 l 197 157 l 269 700 l 370 700 l 264 0 l 118 0 "},"W":{"ha":557,"x_min":15,"x_max":542,"o":"m 86 0 l 15 700 l 121 700 l 170 162 l 172 162 l 224 700 l 344 700 l 396 162 l 398 162 l 447 700 l 542 700 l 471 0 l 334 0 l 284 472 l 282 472 l 232 0 l 86 0 "},"X":{"ha":406,"x_min":11,"x_max":395,"o":"m 11 0 l 138 358 l 17 700 l 133 700 l 207 474 l 209 474 l 285 700 l 389 700 l 268 358 l 395 0 l 279 0 l 199 244 l 197 244 l 115 0 l 11 0 "},"Y":{"ha":394,"x_min":9,"x_max":385,"o":"m 142 0 l 142 298 l 9 700 l 126 700 l 201 443 l 203 443 l 278 700 l 385 700 l 252 298 l 252 0 l 142 0 "},"Z":{"ha":362,"x_min":19,"x_max":341,"o":"m 19 0 l 19 98 l 223 600 l 29 600 l 29 700 l 341 700 l 341 602 l 137 100 l 341 100 l 341 0 l 19 0 "}," ":{"ha":160,"x_min":0,"x_max":0,"o":""},".":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 0 l 41 106 l 147 106 l 147 0 l 41 0 "},",":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 -120 l 77 0 l 41 0 l 41 106 l 147 106 l 147 11 l 92 -120 l 41 -120 "},":":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 381 l 41 487 l 147 487 l 147 381 l 41 381 m 41 0 l 41 106 l 147 106 l 147 0 l 41 0 "},"-":{"ha":270,"x_min":25,"x_max":245,"o":"m 25 300 l 25 400 l 245 400 l 245 300 l 25 300 "},"'":{"ha":188,"x_min":38,"x_max":150,"o":"m 64 474 l 38 700 l 150 700 l 123 474 l 64 474 "},"!":{"ha":210,"x_min":50,"x_max":160,"o":"m 64 185 l 50 408 l 50 700 l 160 700 l 160 408 l 146 185 l 64 185 m 52 0 l 52 106 l 158 106 l 158 0 l 52 0 "},"?":{"ha":363,"x_min":19,"x_max":343,"o":"m 117 185 l 117 227 q 129 298 117 264 q 171 375 140 331 l 171 375 q 220 463 207 426 q 233 541 233 500 l 233 541 q 219 594 233 577 q 178 610 205 610 l 178 610 q 137 594 151 610 q 123 541 123 577 l 123 541 l 123 465 l 19 465 l 19 534 q 60 665 19 619 q 180 710 101 710 l 180 710 q 302 665 260 710 q 343 534 343 619 l 343 534 q 327 446 343 488 q 270 350 310 403 l 270 350 q 226 279 238 307 q 213 223 213 250 l 213 223 l 213 185 l 117 185 m 112 0 l 112 106 l 218 106 l 218 0 l 112 0 "},"&":{"ha":417,"x_min":34,"x_max":397,"o":"m 156 -10 q 65 31 96 -10 q 34 150 34 72 l 34 150 l 34 223 q 53 315 34 278 q 115 369 72 352 l 115 369 l 115 371 q 58 423 76 387 q 39 514 39 458 l 39 514 l 39 527 q 80 656 39 612 q 203 700 121 700 l 203 700 l 329 700 l 329 600 l 205 600 q 164 584 178 600 q 149 532 149 568 l 149 532 l 149 489 q 166 432 149 449 q 215 415 182 415 l 215 415 l 258 415 l 258 493 l 366 493 l 366 415 l 397 415 l 397 315 l 366 315 l 366 85 q 368 37 366 55 q 378 0 370 18 l 378 0 l 268 0 q 258 55 260 22 l 258 55 l 256 55 q 215 6 238 22 q 156 -10 191 -10 l 156 -10 m 197 90 q 258 153 249 90 l 258 153 l 258 315 l 216 315 q 161 295 178 315 q 144 226 144 274 l 144 226 l 144 155 q 158 105 144 120 q 197 90 172 90 l 197 90 "},"·":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 297 l 41 403 l 147 403 l 147 297 l 41 297 "},"×":{"ha":400,"x_min":40,"x_max":359,"o":"m 93 187 l 40 240 l 146 350 l 41 459 l 94 512 l 200 403 l 306 513 l 359 460 l 253 350 l 359 240 l 306 187 l 200 297 l 93 187 "},"#":{"ha":412,"x_min":16,"x_max":396,"o":"m 44 0 l 65 200 l 16 200 l 24 278 l 73 278 l 92 461 l 42 461 l 50 539 l 100 539 l 117 700 l 204 700 l 187 539 l 258 539 l 275 700 l 362 700 l 345 539 l 396 539 l 388 461 l 337 461 l 318 278 l 369 278 l 361 200 l 310 200 l 289 0 l 202 0 l 223 200 l 152 200 l 131 0 l 44 0 m 160 278 l 231 278 l 250 461 l 179 461 l 160 278 "},"@":{"ha":696,"x_min":25,"x_max":672,"o":"m 346 -60 q 104 34 183 -60 q 25 290 25 127 l 25 290 q 67 519 25 417 q 192 681 108 621 q 394 740 275 740 l 394 740 q 607 660 542 740 q 672 446 672 580 l 672 446 q 641 264 672 334 q 566 164 610 194 q 477 133 521 133 l 477 133 q 390 199 396 133 l 390 199 l 388 199 q 350 154 373 168 q 294 139 327 139 l 294 139 q 225 171 249 139 q 200 259 200 202 l 200 259 q 202 293 200 271 l 202 293 l 213 394 q 333 542 230 542 l 333 542 q 415 481 395 542 l 415 481 l 417 481 l 426 538 l 519 538 l 490 259 l 489 243 q 509 224 489 224 l 509 224 q 569 293 548 224 q 589 444 589 361 l 589 444 q 540 599 589 542 q 390 655 491 655 l 390 655 q 189 557 258 655 q 119 285 119 459 l 119 285 q 178 93 119 161 q 352 24 236 24 l 352 24 q 461 39 412 24 q 559 92 509 54 l 559 92 l 551 -4 q 455 -47 504 -35 q 346 -60 406 -60 l 346 -60 m 342 232 q 398 295 391 232 l 398 295 l 408 390 l 409 402 q 397 435 409 424 q 365 446 385 446 l 365 446 q 326 432 340 446 q 308 383 312 417 l 308 383 l 299 298 l 298 283 q 310 245 298 257 q 342 232 321 232 l 342 232 "},"/":{"ha":389,"x_min":9,"x_max":380,"o":"m 9 0 l 285 700 l 380 700 l 104 0 l 9 0 "},"+":{"ha":400,"x_min":27,"x_max":373,"o":"m 161 174 l 161 311 l 27 311 l 27 389 l 161 389 l 161 524 l 239 524 l 239 389 l 373 389 l 373 311 l 239 311 l 239 174 l 161 174 "}},"familyName":"Bebas Neue","ascender":900,"descender":-300,"underlinePosition":-100,"underlineThickness":50,"boundingBox":{"yMin":-200,"xMin":-209,"yMax":912,"xMax":810},"resolution":1000,"original_font_information":{}});
const RED = '#e11d48';

/* ---------- outlines (unit size, y up) ---------- */
function poly(n, r, rot, k, radii) {
  const P = [];
  for (let i = 0; i < n; i++) {
    const a = (rot + i * 360 / n) * Math.PI / 180, rr = radii ? radii[i % radii.length] : r;
    P.push([rr * Math.cos(a), rr * Math.sin(a)]);
  }
  const s = new THREE.Shape();
  P.forEach((v, i) => {
    const p = P[(i + n - 1) % n], q = P[(i + 1) % n];
    const a = [v[0] + (p[0] - v[0]) * k, v[1] + (p[1] - v[1]) * k], b = [v[0] + (q[0] - v[0]) * k, v[1] + (q[1] - v[1]) * k];
    if (i === 0) s.moveTo(a[0], a[1]); else s.lineTo(a[0], a[1]);
    s.quadraticCurveTo(v[0], v[1], b[0], b[1]);
  });
  s.closePath();
  return s;
}
function svgShape(d, cx = 100, cy = 100, sc = 88) {
  // absolute M L H V C Q Z only
  const s = new THREE.Shape(), t = d.match(/[MLHVCQZ]|-?\d*\.?\d+/g);
  let i = 0, x = 0, y = 0, cmd = '';
  const X = v => (v - cx) / sc, Y = v => -(v - cy) / sc, n = () => parseFloat(t[i++]);
  while (i < t.length) {
    if (/[MLHVCQZ]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { x = n(); y = n(); s.moveTo(X(x), Y(y)); cmd = 'L'; }
    else if (cmd === 'L') { x = n(); y = n(); s.lineTo(X(x), Y(y)); }
    else if (cmd === 'H') { x = n(); s.lineTo(X(x), Y(y)); }
    else if (cmd === 'V') { y = n(); s.lineTo(X(x), Y(y)); }
    else if (cmd === 'C') { const a = n(), b = n(), c = n(), e = n(); x = n(); y = n(); s.bezierCurveTo(X(a), Y(b), X(c), Y(e), X(x), Y(y)); }
    else if (cmd === 'Q') { const a = n(), b = n(); x = n(); y = n(); s.quadraticCurveTo(X(a), Y(b), X(x), Y(y)); }
    else if (cmd === 'Z') { s.closePath(); }
  }
  return s;
}
function circleShape(r) { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; }
function rosette(n, r, bulge) {
  const s = new THREE.Shape();
  for (let i = 0; i <= n; i++) {
    const a = Math.PI / 2 + i * 2 * Math.PI / n, p = [r * Math.cos(a), r * Math.sin(a)];
    if (i === 0) { s.moveTo(p[0], p[1]); continue; }
    const m = Math.PI / 2 + (i - .5) * 2 * Math.PI / n, cr = r * bulge;
    s.quadraticCurveTo(cr * Math.cos(m), cr * Math.sin(m), p[0], p[1]);
  }
  return s;
}
const OUT = {
  circle: () => circleShape(1),
  hex: () => poly(6, 1.04, 90, .14),
  hexf: () => poly(6, 1.04, 0, .14),
  oct: () => poly(8, 1.03, 22.5, .1),
  pent: () => poly(5, 1.06, 90, .18),
  star: () => poly(10, 0, 90, .12, [1.06, .74]),
  ros: () => rosette(12, .96, 1.2),
  burst: () => poly(24, 0, 90, .25, [1.04, .9]),
  shield: () => svgShape('M100 10 C124 20 152 24 180 22 V96 C180 148 146 178 100 196 C54 178 20 148 20 96 V22 C48 24 76 20 100 10Z', 100, 103, 90),
  drop: () => svgShape('M100 8 C100 8 34 90 34 132 C34 170 64 196 100 196 C136 196 166 170 166 132 C166 90 100 8 100 8Z', 100, 112, 90),
  heart: () => svgShape('M100 190 C44 150 12 120 12 80 C12 46 38 22 68 22 C84 22 95 32 100 46 C105 32 116 22 132 22 C162 22 188 46 188 80 C188 120 156 150 100 190Z', 100, 100, 92),
  capsule: () => svgShape('M100 8 C138 8 156 30 156 62 V138 C156 170 138 192 100 192 C62 192 44 170 44 138 V62 C44 30 62 8 100 8Z', 100, 100, 92)
};
// sample an outline without the closing point: a near-duplicate start/end point leaves a notch in the bevel
function pts(shape, n) {
  const a = shape.getPoints(n);
  while (a.length > 3 && a[a.length - 1].distanceTo(a[0]) < 1e-4) a.pop();
  return a;
}
function scaled(shape, k) {
  const s = new THREE.Shape();
  pts(shape, 64).forEach((p, i) => i ? s.lineTo(p.x * k, p.y * k) : s.moveTo(p.x * k, p.y * k));
  return s;
}
// points along an outline at a given scale, for slime placement
function ring(shape, k, n = 140) { return shape.getSpacedPoints(n).map(p => new THREE.Vector2(p.x * k, p.y * k)); }

/* ---------- materials & textures ---------- */
function canvasTex(w, h, draw, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const TEX = {};
function pattern(kind) {
  if (TEX[kind]) return TEX[kind];
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    if (kind === 'sun') { g.translate(w / 2, h / 2); for (let i = 0; i < 180; i++) { g.rotate(Math.PI / 90); g.fillStyle = i % 2 ? '#9a9a9a' : '#666'; g.fillRect(0, -1.2, w, 2.4); } }
    else if (kind === 'rings') { for (let r = 4; r < w; r += 7) { g.strokeStyle = (r / 7) % 2 ? '#a0a0a0' : '#5e5e5e'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); } }
    else if (kind === 'tap') { for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) { const gr = g.createLinearGradient(x, y, x + 13, y + 13); gr.addColorStop(0, '#d0d0d0'); gr.addColorStop(1, '#303030'); g.fillStyle = gr; g.fillRect(x + 1, y + 1, 13, 13); } }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.5, .5); t.offset.set(.5, .5);
  return (TEX[kind] = t);
}
function mats(locked) {
  if (locked) {
    const g = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: .9, roughness: .45 });
    return { chrome: g('#3a3a42'), black: g('#1c1c21'), ink: g('#141418'), red: g('#232328'), cream: g('#2c2c33'), slime: new THREE.MeshPhysicalMaterial({ color: '#2a2a31', roughness: .35, clearcoat: .6 }), gem: g('#2a2a30'), letters: g('#0e0e11'), redline: g('#2a2a30') };
  }
  return {
    chrome: new THREE.MeshPhysicalMaterial({ color: '#f2f3f6', metalness: 1, roughness: .08 }),
    black: new THREE.MeshPhysicalMaterial({ color: '#141417', metalness: .6, roughness: .12, clearcoat: 1, clearcoatRoughness: .04 }),
    ink: new THREE.MeshPhysicalMaterial({ color: '#0b0b0e', metalness: .2, roughness: .35, clearcoat: 1, clearcoatRoughness: .05 }),
    red: new THREE.MeshPhysicalMaterial({ color: '#c8103a', metalness: .15, roughness: .3, clearcoat: 1, clearcoatRoughness: .04 }),
    cream: new THREE.MeshPhysicalMaterial({ color: '#f4f0e8', roughness: .22, clearcoat: 1, clearcoatRoughness: .06, sheen: .6, sheenColor: new THREE.Color('#ffffff') }),
    slime: new THREE.MeshPhysicalMaterial({ color: '#ebe7de', roughness: .07, clearcoat: 1, clearcoatRoughness: .02, specularIntensity: 1, ior: 1.45, sheen: .35, sheenColor: new THREE.Color('#ffffff') }),
    gem: new THREE.MeshPhysicalMaterial({ color: '#ff1f4b', metalness: 0, roughness: .02, transmission: .55, thickness: .4, ior: 1.75, clearcoat: 1, attenuationColor: new THREE.Color('#7a0018'), attenuationDistance: .3 }),
    letters: new THREE.MeshPhysicalMaterial({ color: '#0a0a0c', metalness: .3, roughness: .3, clearcoat: 1 }),
    redline: new THREE.MeshPhysicalMaterial({ color: RED, roughness: .25, clearcoat: 1 })
  };
}
function dialMat(M, dial, pat, locked) {
  const base = dial === 'red' ? M.red : M.ink, m = base.clone();
  if (pat && !locked) { m.bumpMap = pattern(pat); m.bumpScale = pat === 'tap' ? 2.4 : 1.2; }
  return m;
}

/* ---------- parts ---------- */
const D = .2; // rim depth
function extrude(shape, depth, bevel, curve = 64) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: !!bevel, bevelThickness: bevel ? bevel[0] : 0, bevelSize: bevel ? bevel[1] : 0, bevelSegments: bevel ? 8 : 0, curveSegments: curve, steps: 1 });
  g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
}
function text3d(t, size, depth, M, mat) {
  const g = new TextGeometry(t, { font: FONT, size, depth, curveSegments: 10, bevelEnabled: true, bevelThickness: depth * .35, bevelSize: size * .035, bevelSegments: 4 });
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, 0);
  return new THREE.Mesh(g, mat || M.chrome);
}
function swordShape() {
  return svgShape('M100 10 L106 28 L106 132 L94 132 L94 28Z', 100, 100, 100);
}
function swords(M, sc = 1) {
  const g = new THREE.Group();
  [-1, 1].forEach(sd => {
    const s = new THREE.Group();
    s.add(new THREE.Mesh(extrude(swordShape(), .03, [.02, .012], 12), M.chrome));
    const guard = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .36, 6, 16), M.chrome); guard.rotation.z = Math.PI / 2; guard.position.y = -.33; s.add(guard);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .26, 20), M.black); grip.position.y = -.5; s.add(grip);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(.065, 24, 16), M.gem); pom.position.y = -.66; s.add(pom);
    s.rotation.z = sd * .66; g.add(s);
  });
  g.scale.setScalar(sc); return g;
}
function crown(M) {
  const c = svgShape('M58 150 L50 76 L80 108 L100 58 L120 108 L150 76 L142 150Z', 100, 100, 100), g = new THREE.Group();
  g.add(new THREE.Mesh(extrude(c, .05, [.03, .02], 24), M.chrome));
  const band = new THREE.Mesh(extrude(svgShape('M56 150 H144 V168 H56Z', 100, 100, 100), .05, [.03, .02], 8), M.chrome); g.add(band);
  [[-.5, .24], [0, .42], [.5, .24]].forEach(([x, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.055, 24, 16), M.gem); b.position.set(x, y, .03); g.add(b); });
  return g;
}
function laurel(M) {
  const g = new THREE.Group(), leaf = new THREE.Shape(); leaf.moveTo(0, -.11); leaf.quadraticCurveTo(.06, 0, 0, .11); leaf.quadraticCurveTo(-.06, 0, 0, -.11);
  const lg = extrude(leaf, .02, [.015, .01], 10);
  [-1, 1].forEach(sd => {
    for (let k = 0; k < 9; k++) {
      const th = (212 + k * 14) * Math.PI / 180, r = .58, m = new THREE.Mesh(lg, M.chrome);
      m.position.set(sd * -r * Math.cos(th), r * Math.sin(th) - .02, 0); m.rotation.z = sd * -(th - Math.PI / 2) + sd * .5; g.add(m);
    }
  });
  return g;
}
function flake(M) {
  const g = new THREE.Group(), bar = (l, w) => new THREE.CapsuleGeometry(w, l, 6, 12);
  for (let k = 0; k < 6; k++) {
    const a = new THREE.Group(); a.rotation.z = k * Math.PI / 3;
    const m = new THREE.Mesh(bar(.5, .035), M.chrome); m.position.y = .27; a.add(m);
    [[.22, .11], [.36, .07]].forEach(([y, l]) => [-1, 1].forEach(sd => { const b = new THREE.Mesh(bar(l, .025), M.chrome); b.position.set(sd * l * .45, y + l * .35, 0); b.rotation.z = sd * -.75; a.add(b); }));
    g.add(a);
  }
  return g;
}
function screws(M, n, r) {
  const g = new THREE.Group();
  for (let k = 0; k < n; k++) {
    const a = (22.5 + k * 360 / n) * Math.PI / 180, s = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .03, 6), M.chrome);
    s.rotation.x = Math.PI / 2; s.rotation.y = k; s.position.set(r * Math.cos(a), r * Math.sin(a), D / 2 + .065); g.add(s);
  }
  return g;
}
function gem(M, r = .08) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 1), M.gem); m.scale.set(1, 1.15, .7); return m; }
function dropGem(M, h = .7) {
  const pts = []; for (let i = 0; i <= 64; i++) { const th = Math.PI - i / 64 * Math.PI; pts.push(new THREE.Vector2(Math.max(.0005, Math.sin(th) * Math.pow(Math.sin(th / 2), 1.6) * h * .52), Math.cos(th) * h * .55)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), M.slime); m.position.z = .07; m.scale.z = .42; return m;
}
function plate(t, M, w = 1.2) {
  const g = new THREE.Group(), s = new THREE.Shape(), h = .27, r = .08, x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  g.add(new THREE.Mesh(extrude(s, .06, [.03, .025], 24), M.chrome));
  const line = new THREE.Mesh(new THREE.BoxGeometry(w - .16, .018, .02), M.redline); line.position.set(0, -.095, .065); g.add(line);
  const safe = (t || '').toUpperCase().split('').filter(c => FONT.data.glyphs[c]).join('') || '@';
  const txt = text3d(safe, safe.length > 9 ? .12 : .15, .012, M, M.letters); txt.position.set(0, .012, .055);
  const k = Math.min(1, (w - .2) / (safe.length * (safe.length > 9 ? .075 : .09))); txt.scale.x = k; g.add(txt);
  return g;
}
function creamFill(shape, level, M) {
  // cream poured into the dial up to `level` (y), with a wavy surface
  const pp = pts(shape, 80), s = new THREE.Shape(), low = pp.filter(p => p.y < level);
  const wave = []; for (let i = 0; i <= 24; i++) { const x = -1 + i / 12; wave.push([x, level + Math.sin(i * .9) * .025]); }
  s.moveTo(-1.2, -1.3); s.lineTo(1.2, -1.3); s.lineTo(1.2, level); for (let i = wave.length - 1; i >= 0; i--) s.lineTo(wave[i][0], wave[i][1]); s.lineTo(-1.2, level); s.closePath();
  return { shape: s, low };
}

/* ---------- slime (metaballs) ---------- */
function slime(spec, outline, M, res) {
  const mc = new MarchingCubes(res, M.slime, false, false, 60000), S = 1.32;
  mc.isolation = 80; mc.scale.setScalar(S);
  const F = v => (v / S + 1) / 2, add = (x, y, z, r) => { const st = r * r * 12 * 1.6; mc.addBall(F(x), F(y), F(z), st, 12); };
  const sl = spec.slime || {}, top = (sl.top ?? .35) + .14, zf = D / 2 + .02;
  // coat over the rim top edge
  ring(outline, .93, 160).forEach((p, i) => {
    if (p.y < top) return;
    const k = Math.min(1, (p.y - top) / .3), r = .036 + .026 * k + .02 * Math.pow(Math.sin(i * .37 + p.x * 3), 2);
    add(p.x, p.y + .005, zf + .035, r); if (i % 2 === 0) add(p.x * 1.03, p.y * 1.03 + .01, 0, r * .85);
  });
  // drips: [x, length, thickness, inside(1)/outside(0)]
  (sl.drips || []).forEach(([x, len, th = 1]) => {
    let y0 = -2; ring(outline, .9, 200).forEach(p => { if (Math.abs(p.x - x) < .04 && p.y > y0) y0 = p.y; });
    if (y0 < -1.5) return;
    const n = Math.round(len / .045);
    for (let j = 0; j <= n; j++) { const t = j / n, r = (.055 - .02 * t) * th; add(x + Math.sin(j * 1.3) * .004, y0 - j * .045, zf + .045, r); }
    add(x, y0 - len - .03, zf + .05, .075 * th);
  });
  (sl.bottom || []).forEach(([x, len]) => {
    let y0 = 2; ring(outline, 1, 200).forEach(p => { if (Math.abs(p.x - x) < .05 && p.y < y0) y0 = p.y; });
    const n = Math.round(len / .045);
    add(x, y0 + .02, .05, .08);
    for (let j = 0; j <= n; j++) add(x, y0 - j * .045, .04, .05 - .015 * j / n);
    add(x, y0 - len - .04, .04, .07);
  });
  (sl.blobs || []).forEach(([x, y, r]) => add(x, y, zf + .06, r));
  mc.update();
  return mc;
}

/* ---------- catalog ---------- */
const DESIGNS = {
  first: { shape: 'circle', rim: 'chrome', dial: 'ink', pat: 'rings', emb: [{ k: 'drop', y: -.06 }], slime: { top: .45, drips: [[-.55, .22], [-.3, .4, 1.05], [-.05, .16, .8], [.22, .5, 1.15], [.5, .26]], bottom: [[.12, .26], [-.35, .14]] } },
  wk: { shape: 'hex', rim: 'chrome', dial: 'red', pat: 'sun', emb: [{ k: 'text', t: '7', s: .95 }], slime: { top: .4, drips: [[-.48, .2], [-.25, .36], [.05, .58, 1.15], [.3, .24, .9], [.5, .3]], bottom: [[-.2, .18]] } },
  mo: { shape: 'shield', rim: 'chrome', dial: 'ink', pat: 'sun', emb: [{ k: 'text', t: '30', s: .78, y: -.05 }, { k: 'gem', y: .98 }], slime: { top: .45, drips: [[-.6, .2], [-.38, .34], [-.1, .6, 1.15], [.18, .22, .85], [.4, .4], [.62, .16]] } },
  cent: { shape: 'oct', rim: 'chrome', dial: 'ink', pat: 'tap', screws: 8, emb: [{ k: 'text', t: '100', s: .62 }], slime: { top: .45, drips: [[-.5, .22], [-.25, .38], [.05, .5, 1.1], [.3, .2, .85], [.52, .3]], bottom: [[.3, .18]] } },
  ten: { shape: 'ros', rim: 'chrome', dial: 'red', pat: 'sun', emb: [{ k: 'text', t: '10', s: .78 }], slime: { top: .4, drips: [[-.45, .2], [-.22, .34], [.05, .2, .8], [.25, .46, 1.1], [.48, .24]] } },
  duel: { shape: 'circle', rim: 'chrome', dial: 'split', pat: 'sun', emb: [{ k: 'swords', s: .95 }], slime: { top: .45, drips: [[-.55, .22], [-.3, .36], [.02, .18, .8], [.28, .5, 1.1], [.52, .24]], bottom: [[-.15, .24], [.4, .14]] } },
  glad: { shape: 'pent', rim: 'chrome', dial: 'red', pat: 'sun', emb: [{ k: 'crown', s: .66, y: .2 }, { k: 'text', t: '5', s: .5, y: -.38 }], slime: { top: .4, drips: [[-.42, .2], [-.18, .32], [.05, .42, 1.1], [.3, .26], [.5, .16]] } },
  crew: { shape: 'capsule', rim: 'chrome', dial: 'ink', pat: 'rings', fill: -.05, emb: [{ k: 'text', t: 'FULL', s: .22, y: .2 }], slime: { top: .5, drips: [[-.3, .22], [-.08, .4, 1.1], [.16, .2, .85], [.32, .3]] } },
  og: { shape: 'circle', rim: 'black', dial: 'ink', pat: 'rings', emb: [{ k: 'text', t: 'OG', s: .78, y: .04 }, { k: 'text', t: '2026', s: .2, y: -.45 }, { k: 'gem', y: 1 }], slime: { top: .45, drips: [[-.55, .2], [-.32, .36], [-.05, .16, .8], [.25, .5, 1.1], [.52, .26]], bottom: [[0, .3], [-.4, .15]] } },
  win: { shape: 'hexf', rim: 'chrome', dial: 'ink', pat: 'rings', emb: [{ k: 'flake' }], slime: { top: .55, drips: [[-.55, .18, .8], [-.3, .3, .9], [-.05, .22, .8], [.2, .36, .9], [.45, .2, .8]] } },
  ny: { shape: 'burst', rim: 'chrome', dial: 'red', pat: 'sun', emb: [{ k: 'text', t: '27', s: .8 }], slime: { top: .45, drips: [[-.48, .22], [-.24, .36], [.02, .2, .8], [.24, .48, 1.1], [.48, .24]], blobs: [[-.95, .78, .06], [.98, .66, .05], [1.08, .15, .04], [-1.02, .1, .035]] } },
  val: { shape: 'heart', rim: 'chrome', dial: 'red', pat: 'rings', emb: [{ k: 'text', t: '14', s: .66, y: -.08 }], slime: { top: .4, drips: [[-.62, .2], [-.4, .34], [-.18, .18, .8], [.2, .24, .85], [.42, .44, 1.1], [.64, .18]], bottom: [[0, .24]] } },
  pduel: { shape: 'circle', rim: 'chrome', dial: 'split', pat: 'sun', emb: [{ k: 'swords', s: .78, y: .12 }, { k: 'plate', y: -.4 }], slime: { top: .45, drips: [[-.55, .2], [-.32, .3], [.25, .36, 1.1], [.5, .2]], bottom: [[.2, .2]] } },
  ev: { shape: 'burst', rim: 'black', dial: 'red', pat: 'sun', emb: [{ k: 'text', t: '@wk', s: .17, y: .44 }, { k: 'plate', y: -.04, w: 1.34 }, { k: 'gem', y: 1 }], slime: { top: .45, drips: [[-.48, .22], [-.24, .36], [.02, .2, .8], [.24, .48, 1.1], [.48, .24]] } },
  pcrew: { shape: 'capsule', rim: 'chrome', dial: 'ink', pat: 'rings', fill: -.3, emb: [{ k: 'text', t: '@wk', s: .2, y: .3 }, { k: 'plate', y: .02, w: 1 }], slime: { top: .5, drips: [[-.3, .16], [-.1, .26, 1.05], [.3, .2]] } }
};

function build(design, opts = {}) {
  const locked = !!opts.locked, M = mats(locked), spec = typeof design === 'string' ? DESIGNS[design] : design;
  const root = new THREE.Group(), outline = OUT[spec.shape](), K = .8;
  // rim: outline with a hole
  const rimS = outline.clone ? outline.clone() : outline; const hole = scaled(outline, K);
  const rs = new THREE.Shape(pts(outline, 96)); rs.holes.push(new THREE.Path(pts(hole, 96).reverse()));
  root.add(new THREE.Mesh(extrude(rs, D, [.07, .06], 96), spec.rim === 'black' ? M.black : M.chrome));
  // inner bevel step
  const st = new THREE.Shape(pts(scaled(outline, K + .005), 96)); st.holes.push(new THREE.Path(pts(scaled(outline, K - .05), 96).reverse()));
  const step = new THREE.Mesh(extrude(st, .04, [.02, .012], 96), M.chrome); step.position.z = D / 2 - .06; root.add(step);
  // dial (recessed, domed edge)
  const dialS = scaled(outline, K - .02);
  if (spec.dial === 'split') {
    const half = (sgn, mat) => { const m = new THREE.Mesh(extrude(dialS, .05, [.03, .03], 96), mat); return m; };
    const L = half(-1, dialMat(M, 'ink', spec.pat, locked)), R = half(1, dialMat(M, 'red', spec.pat, locked));
    const cl = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)], cr = [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)];
    L.material.clippingPlanes = cl; R.material.clippingPlanes = cr; L.position.z = R.position.z = -.02; root.add(L, R);
  } else {
    const dm = new THREE.Mesh(extrude(dialS, .05, [.03, .03], 96), dialMat(M, spec.dial, spec.pat, locked)); dm.position.z = -.02; root.add(dm);
  }
  const zf = .045; // dial front
  if (spec.fill != null) {
    const { shape } = creamFill(outline, spec.fill, M);
    const g = extrude(shape, .04, [.02, .02], 24), m = new THREE.Mesh(g, M.cream);
    const clipMat = M.cream.clone(); m.material = clipMat;
    // clip the fill to the dial outline using a stencil-free trick: intersect via scaling the shape points
    const dpts = pts(dialS, 96); const fillS = new THREE.Shape(); let started = false;
    const lvl = spec.fill;
    const poly2 = dpts.map(p => [p.x, p.y]);
    // build polygon of dial below the wave level
    const below = []; for (let i = 0; i < poly2.length; i++) { const a = poly2[i], b = poly2[(i + 1) % poly2.length]; if (a[1] <= lvl) below.push(a); if ((a[1] - lvl) * (b[1] - lvl) < 0) { const t = (lvl - a[1]) / (b[1] - a[1]); below.push([a[0] + t * (b[0] - a[0]), lvl]); } }
    below.forEach((p, i) => { const y = Math.abs(p[1] - lvl) < 1e-6 ? lvl + Math.sin(p[0] * 9) * .02 : p[1]; if (!started) { fillS.moveTo(p[0], y); started = true; } else fillS.lineTo(p[0], y); });
    fillS.closePath();
    const fm = new THREE.Mesh(extrude(fillS, .03, [.025, .02], 48), M.cream); fm.position.z = zf + .02; root.add(fm);
    if (!locked) [[-.2, lvl - .25, .035], [.18, lvl - .45, .025], [-.05, lvl - .62, .04]].forEach(([x, y, r]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M.slime); b.position.set(x, y, zf + .09); root.add(b); });
  }
  (spec.emb || []).forEach(e => {
    let o;
    if (e.k === 'text') { const t = e.t === '@wk' ? (opts.sub || 'WK') : e.t; o = text3d(t, e.s, .06, M); }
    else if (e.k === 'drop') { o = dropGem(M, .8); o.position.y = .02; }
    else if (e.k === 'swords') o = swords(M, e.s || 1);
    else if (e.k === 'laurel') o = laurel(M);
    else if (e.k === 'crown') { o = crown(M); o.scale.setScalar(e.s || .55); }
    else if (e.k === 'flake') o = flake(M);
    else if (e.k === 'gem') { o = gem(M, .09); o.position.z = D / 2 + .05; }
    else if (e.k === 'plate') o = plate(opts.name || 'NAME', M, e.w || 1.2);
    if (!o) return;
    o.position.y += e.y || 0; if (e.k !== 'gem') o.position.z = zf + .03; root.add(o);
  });
  if (spec.screws) root.add(screws(M, spec.screws, .9));
  root.add(slime(spec, outline, M, opts.res || 56));
  // engraved back
  if (opts.back) {
    const bt = canvasTex(1024, 1024, (g, w, h) => {
      const cx = w / 2, cy = h / 2;
      const bg = g.createRadialGradient(cx * .7, cy * .55, 40, cx, cy, w * .72); bg.addColorStop(0, '#f3f4f7'); bg.addColorStop(.55, '#c9ccd3'); bg.addColorStop(1, '#8e929b'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.globalAlpha = .07; for (let rr = 12; rr < w * .75; rr += 5) { g.strokeStyle = rr % 10 ? '#ffffff' : '#000000'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.stroke(); } g.globalAlpha = 1;
      const lines = (opts.back || []).filter(Boolean), fit = (t, px, maxW) => { let f = px; g.font = f + 'px "Bebas Neue", Impact, sans-serif'; while (g.measureText(t).width > maxW && f > 30) { f -= 4; g.font = f + 'px "Bebas Neue", Impact, sans-serif'; } return f; };
      const sizes = lines.map((l, i) => fit(l, i === 0 ? 190 : 104, i === 0 ? 720 : 640)), gap = 34, total = sizes.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
      let y = cy - total / 2; g.textAlign = 'center'; g.textBaseline = 'top';
      lines.forEach((l, i) => {
        g.font = sizes[i] + 'px "Bebas Neue", Impact, sans-serif';
        g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(l, cx, y + 3);
        g.fillStyle = i === 0 ? '#121317' : '#2a2c32'; g.fillText(l, cx, y);
        if (i === 0 && lines.length > 1) { g.fillStyle = '#e11d48'; g.fillRect(cx - 70, y + sizes[i] + gap / 2 - 3, 140, 6); }
        y += sizes[i] + gap;
      });
    }, true);
    bt.repeat.set(.5 / (K - .02) * .98, .5 / (K - .02) * .98); bt.offset.set(.5, .5); bt.wrapS = bt.wrapT = THREE.ClampToEdgeWrapping;
    const bm = new THREE.MeshPhysicalMaterial({ color: locked ? '#5a5a62' : '#ffffff', map: bt, metalness: .55, roughness: .34, bumpMap: bt, bumpScale: -.8, envMapIntensity: .55, clearcoat: .4, clearcoatRoughness: .2 });
    const bp = new THREE.Mesh(new THREE.ShapeGeometry(dialS, 64), bm);
    const uv = bp.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (2 * (K - .02)) + .5, uv.getY(i) / (2 * (K - .02)) + .5);
    bt.repeat.set(1, 1); bt.offset.set(0, 0);
    bp.rotation.y = Math.PI; bp.position.z = -.02 - .025 - .035; root.add(bp);
  }
  root.scale.z = opts.thick || .5;
  root.userData.dispose = () => root.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  return root;
}

/* ---------- environment / renderer ---------- */
function envScene() {
  const s = new THREE.Scene(), sg = new THREE.SphereGeometry(30, 64, 32), col = [], c = new THREE.Color();
  const pos = sg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 30; // -1..1
    if (y > .08) c.setRGB(1, 1, 1).multiplyScalar(.08 + .35 * Math.pow(y, 1.5));
    else if (y > -.04) c.setRGB(.03, .03, .035);
    else c.setRGB(.2, .2, .22).multiplyScalar(.3 + .5 * Math.min(1, -y * 2));
    col.push(c.r, c.g, c.b);
  }
  sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const box = new THREE.BoxGeometry(1, 1, 1);
  const L = (cl, i, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(cl).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); s.add(m); };
  L('#ffffff', 7, -6, 9, 5, 9, .4, 7);     // key softbox top-left
  L('#ffffff', 5, 0, 12, -2, 16, .4, 3);   // top strip
  L('#ffffff', 3, 9, 2, 4, .4, 9, 5);      // right strip
  L(RED, 3.2, -10, 0, 1, .4, 7, 10);       // brand red strip, left
  L(RED, 1.4, 4, -6, 6, 6, .3, 3);         // red floor kick
  L('#0a0a0c', 1, 0, 0, -12, 30, 6, .5);   // dark band behind
  L('#ffffff', 6, -5, 5, 14, 6, 4, .4);    // big softbox behind camera, upper left
  L('#ffffff', 2.5, 2, -5, 14, 10, 1.2, .4); // low strip behind camera
  L('#050506', 1, 3, -1, 14, 6, 9, .3);    // black flag behind camera, right
  L('#ffffff', 2, 8, 6, 12, 3, 3, .3);     // small kicker
  for (let i = -7; i <= 7; i++) L('#ffffff', .12 + 1.6 * Math.max(0, 1 - Math.abs(i + 3) / 4) * (i % 2 ? 1 : .35), i * 2.1, 1.5, 15, 1.9, 9, .3); // graded wall behind camera
  return s;
}
let SH = null;
function shared() {
  if (SH) return SH;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(envScene(), .03).texture;
  SH = { r, env }; return SH;
}
function stage(env) {
  const sc = new THREE.Scene(); sc.environment = env;
  const k = new THREE.DirectionalLight('#ffffff', 1.6); k.position.set(-2, 3, 4); sc.add(k);
  const f = new THREE.DirectionalLight('#ffd9e0', .5); f.position.set(3, -1, 2); sc.add(f);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 50); cam.position.set(0, 0, 6.2);
  return { sc, cam };
}

/** Render a still of an award. Returns a promise of a blob URL. */
function thumb(design, opts = {}) {
  const size = opts.size || 360, { r, env } = shared(), { sc, cam } = stage(env);
  r.setPixelRatio(1); r.setSize(size, size, false); r.setClearColor(0, 0);
  const g = build(design, Object.assign({ res: 48 }, opts)); g.rotation.set(opts.rx ?? 0, opts.ry ?? 0, 0); sc.add(g);
  r.render(sc, cam);
  return new Promise(res => r.domElement.toBlob(b => { g.userData.dispose(); res(URL.createObjectURL(b)); }, 'image/png'));
}

/** Live viewer: drag to spin with momentum, tap to flip. Returns {dispose}. */
function viewer(el, design, opts = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(envScene(), .03).texture, { sc, cam } = stage(env);
  const g = build(design, Object.assign({ res: 64, back: opts.back || ['CREAMER'] }, opts)); sc.add(g);
  const cv = r.domElement; cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab'; el.appendChild(cv);
  const fit = () => { const w = el.clientWidth, h = el.clientHeight; r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(el);
  let rot = 0, vel = 0, tgt = 0, dn = null, raf = 0, t0 = performance.now();
  const down = e => { dn = { x: e.clientX, m: 0 }; vel = 0; tgt = null; try { cv.setPointerCapture(e.pointerId); } catch (_) {} };
  const move = e => { if (!dn) return; const dx = e.clientX - dn.x; dn.x = e.clientX; dn.m += Math.abs(dx); rot += dx * .012; vel = dx * .012; };
  const up = () => { if (!dn) return; const tap = dn.m < 5; dn = null; if (tap) { vel = 0; tgt = Math.round(rot / Math.PI) * Math.PI + Math.PI; } };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!dn) {
      if (Math.abs(vel) > .002) { rot += vel; vel *= .95; }
      else { vel = 0; const t = tgt != null ? tgt : Math.round(rot / Math.PI) * Math.PI; rot += (t - rot) * .09; if (Math.abs(t - rot) < .0005) { rot = t; tgt = null; } }
    }
    const tt = (performance.now() - t0) / 1000;
    g.rotation.y = rot; g.position.y = Math.sin(tt * 1.1) * .02;
    r.render(sc, cam);
  };
  loop();
  return { dispose() { cancelAnimationFrame(raf); ro.disconnect(); g.userData.dispose(); r.dispose(); cv.remove(); } };
}

window.AW3D = { thumb, viewer, build, DESIGNS };
window.dispatchEvent(new Event('aw3d'));
