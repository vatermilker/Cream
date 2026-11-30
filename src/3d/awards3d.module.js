// Creamer awards: 20 designs in five finishes (steel, chrome, gold, enamel, obsidian). three.js.
import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { Font } from 'three/addons/loaders/FontLoader.js';

const FONT = new Font({"glyphs":{"0":{"ha":400,"x_min":33,"x_max":367,"o":"m 200 -10 q 76 36 119 -10 q 33 166 33 82 l 33 166 l 33 534 q 76 664 33 618 q 200 710 119 710 l 200 710 q 324 664 281 710 q 367 534 367 618 l 367 534 l 367 166 q 324 36 367 82 q 200 -10 281 -10 l 200 -10 m 200 90 q 257 159 257 90 l 257 159 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 159 q 200 90 143 90 l 200 90 "},"1":{"ha":400,"x_min":80,"x_max":305,"o":"m 195 0 l 195 534 l 80 534 l 80 612 q 156 620 127 612 q 201 647 184 628 q 231 700 218 665 l 231 700 l 305 700 l 305 0 l 195 0 "},"2":{"ha":400,"x_min":39,"x_max":367,"o":"m 39 0 l 39 76 q 63 205 39 151 q 149 323 87 258 l 149 323 q 234 434 210 388 q 257 530 257 480 l 257 530 q 243 593 257 575 q 200 610 228 610 l 200 610 q 143 541 143 610 l 143 541 l 143 466 l 39 466 l 39 534 q 81 665 39 619 q 203 710 123 710 l 203 710 q 325 665 283 710 q 367 534 367 619 l 367 534 q 337 409 367 470 q 231 269 306 348 l 231 269 q 165 185 182 217 q 148 115 148 152 l 148 115 l 148 100 l 357 100 l 357 0 l 39 0 "},"3":{"ha":400,"x_min":33,"x_max":361,"o":"m 197 -10 q 75 35 116 -10 q 33 164 33 80 l 33 164 l 33 221 l 137 221 l 137 159 q 194 90 137 90 l 194 90 q 237 108 222 90 q 251 169 251 125 l 251 169 l 251 226 q 234 295 251 274 q 179 315 217 315 l 179 315 l 142 315 l 142 415 l 182 415 q 232 432 215 415 q 248 489 248 449 l 248 489 l 248 540 q 233 593 248 576 q 193 610 218 610 l 193 610 q 140 545 140 610 l 140 545 l 140 499 l 36 499 l 36 536 q 78 665 36 620 q 197 710 119 710 l 197 710 q 317 666 276 710 q 358 537 358 621 l 358 537 l 358 512 q 339 421 358 455 q 280 371 320 386 l 280 371 l 280 369 q 342 317 323 353 q 361 225 361 281 l 361 225 l 361 163 q 320 35 361 79 q 197 -10 278 -10 l 197 -10 "},"4":{"ha":400,"x_min":15,"x_max":387,"o":"m 225 0 l 225 127 l 15 127 l 15 227 l 215 700 l 335 700 l 335 227 l 387 227 l 387 127 l 335 127 l 335 0 l 225 0 m 115 227 l 225 227 l 225 500 l 223 500 l 115 227 "},"5":{"ha":400,"x_min":38,"x_max":366,"o":"m 202 -10 q 80 36 122 -10 q 38 166 38 81 l 38 166 l 38 221 l 142 221 l 142 158 q 199 90 142 90 l 199 90 q 256 158 256 90 l 256 158 l 256 315 q 199 384 256 384 l 199 384 q 142 315 142 384 l 142 315 l 142 309 l 38 309 l 58 700 l 348 700 l 348 600 l 156 600 l 147 433 l 149 433 q 244 484 180 484 l 244 484 q 335 443 304 484 q 366 324 366 402 l 366 324 l 366 166 q 324 36 366 81 q 202 -10 282 -10 l 202 -10 "},"6":{"ha":400,"x_min":36,"x_max":370,"o":"m 203 -10 q 79 36 122 -10 q 36 166 36 82 l 36 166 l 36 528 q 204 710 36 710 l 204 710 q 326 665 284 710 q 368 534 368 619 l 368 534 l 368 521 l 264 521 l 264 541 q 207 610 264 610 l 207 610 q 161 591 176 610 q 146 524 146 572 l 146 524 l 146 390 l 148 390 q 248 451 177 451 l 248 451 q 339 410 308 451 q 370 291 370 369 l 370 291 l 370 166 q 327 36 370 82 q 203 -10 284 -10 l 203 -10 m 203 90 q 260 158 260 90 l 260 158 l 260 282 q 203 351 260 351 l 203 351 q 146 282 146 351 l 146 282 l 146 158 q 203 90 146 90 l 203 90 "},"7":{"ha":400,"x_min":34,"x_max":364,"o":"m 80 0 l 256 600 l 34 600 l 34 700 l 364 700 l 364 604 l 192 0 l 80 0 "},"8":{"ha":400,"x_min":28,"x_max":372,"o":"m 200 -10 q 73 35 117 -10 q 28 163 28 79 l 28 163 l 28 225 q 45 313 28 277 q 100 368 62 348 l 100 368 l 100 370 q 49 423 65 389 q 32 508 32 456 l 32 508 l 32 537 q 76 666 32 621 q 200 710 119 710 l 200 710 q 325 666 281 710 q 368 537 368 621 l 368 537 l 368 508 q 300 370 368 408 l 300 370 l 300 368 q 355 313 338 348 q 372 225 372 277 l 372 225 l 372 163 q 328 35 372 79 q 200 -10 283 -10 l 200 -10 m 200 415 q 258 485 258 415 l 258 485 l 258 540 q 200 610 258 610 l 200 610 q 142 540 142 610 l 142 540 l 142 485 q 200 415 142 415 l 200 415 m 200 90 q 262 169 262 90 l 262 169 l 262 236 q 200 315 262 315 l 200 315 q 138 236 138 315 l 138 236 l 138 169 q 200 90 138 90 l 200 90 "},"9":{"ha":400,"x_min":30,"x_max":364,"o":"m 196 -10 q 74 36 116 -10 q 32 166 32 81 l 32 166 l 32 179 l 136 179 l 136 159 q 193 90 136 90 l 193 90 q 239 109 224 90 q 254 176 254 128 l 254 176 l 254 310 l 252 310 q 152 249 223 249 l 152 249 q 61 290 92 249 q 30 409 30 331 l 30 409 l 30 534 q 73 664 30 618 q 197 710 116 710 l 197 710 q 321 664 278 710 q 364 534 364 618 l 364 534 l 364 172 q 196 -10 364 -10 l 196 -10 m 197 349 q 254 418 254 349 l 254 418 l 254 542 q 197 610 254 610 l 197 610 q 140 542 140 610 l 140 542 l 140 418 q 197 349 140 349 l 197 349 "},"A":{"ha":401,"x_min":12,"x_max":389,"o":"m 12 0 l 126 700 l 275 700 l 389 0 l 279 0 l 259 139 l 259 137 l 134 137 l 114 0 l 12 0 m 147 232 l 246 232 l 197 578 l 195 578 l 147 232 "},"B":{"ha":404,"x_min":41,"x_max":381,"o":"m 41 0 l 41 700 l 207 700 q 331 661 292 700 q 370 539 370 621 l 370 539 l 370 511 q 353 423 370 457 q 299 374 335 389 l 299 374 l 299 372 q 381 226 381 344 l 381 226 l 381 166 q 339 43 381 85 q 214 0 296 0 l 214 0 l 41 0 m 151 415 l 194 415 q 244 432 227 415 q 260 489 260 449 l 260 489 l 260 528 q 247 583 260 566 q 204 600 233 600 l 204 600 l 151 600 l 151 415 m 151 100 l 214 100 q 257 116 243 100 q 271 169 271 131 l 271 169 l 271 230 q 255 297 271 278 q 200 315 238 315 l 200 315 l 151 315 l 151 100 "},"C":{"ha":383,"x_min":34,"x_max":358,"o":"m 196 -10 q 76 35 117 -10 q 34 162 34 80 l 34 162 l 34 538 q 76 665 34 620 q 196 710 117 710 l 196 710 q 317 665 275 710 q 358 538 358 620 l 358 538 l 358 464 l 254 464 l 254 545 q 199 610 254 610 l 199 610 q 144 545 144 610 l 144 545 l 144 154 q 199 90 144 90 l 199 90 q 254 154 254 90 l 254 154 l 254 261 l 358 261 l 358 162 q 317 35 358 80 q 196 -10 275 -10 l 196 -10 "},"D":{"ha":406,"x_min":41,"x_max":373,"o":"m 41 0 l 41 700 l 209 700 q 332 656 291 700 q 373 527 373 612 l 373 527 l 373 173 q 332 44 373 88 q 209 0 291 0 l 209 0 l 41 0 m 151 100 l 207 100 q 249 116 234 100 q 263 168 263 132 l 263 168 l 263 532 q 249 584 263 568 q 207 600 234 600 l 207 600 l 151 600 l 151 100 "},"E":{"ha":363,"x_min":41,"x_max":341,"o":"m 41 0 l 41 700 l 341 700 l 341 600 l 151 600 l 151 415 l 302 415 l 302 315 l 151 315 l 151 100 l 341 100 l 341 0 l 41 0 "},"F":{"ha":344,"x_min":41,"x_max":332,"o":"m 41 0 l 41 700 l 332 700 l 332 600 l 151 600 l 151 405 l 293 405 l 293 305 l 151 305 l 151 0 l 41 0 "},"G":{"ha":391,"x_min":33,"x_max":361,"o":"m 197 -10 q 75 36 117 -10 q 33 166 33 81 l 33 166 l 33 534 q 75 665 33 619 q 197 710 117 710 l 197 710 q 319 665 277 710 q 361 534 361 619 l 361 534 l 361 474 l 257 474 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 158 q 200 90 143 90 l 200 90 q 257 158 257 90 l 257 158 l 257 295 l 202 295 l 202 395 l 361 395 l 361 166 q 319 36 361 81 q 197 -10 277 -10 l 197 -10 "},"H":{"ha":420,"x_min":41,"x_max":379,"o":"m 41 0 l 41 700 l 151 700 l 151 415 l 269 415 l 269 700 l 379 700 l 379 0 l 269 0 l 269 315 l 151 315 l 151 0 l 41 0 "},"I":{"ha":192,"x_min":41,"x_max":151,"o":"m 41 0 l 41 700 l 151 700 l 151 0 l 41 0 "},"J":{"ha":265,"x_min":16,"x_max":227,"o":"m 67 -4 q 16 0 37 -4 l 16 0 l 16 100 q 52 96 32 96 l 52 96 q 101 113 85 96 q 117 163 117 129 l 117 163 l 117 700 l 227 700 l 227 166 q 188 38 227 80 q 67 -4 148 -4 l 67 -4 "},"K":{"ha":414,"x_min":41,"x_max":403,"o":"m 41 0 l 41 700 l 151 700 l 151 405 l 291 700 l 401 700 l 270 443 l 403 0 l 288 0 l 195 312 l 151 223 l 151 0 l 41 0 "},"L":{"ha":344,"x_min":41,"x_max":332,"o":"m 41 0 l 41 700 l 151 700 l 151 100 l 332 100 l 332 0 l 41 0 "},"M":{"ha":538,"x_min":41,"x_max":497,"o":"m 41 0 l 41 700 l 198 700 l 268 199 l 270 199 l 340 700 l 497 700 l 497 0 l 393 0 l 393 530 l 391 530 l 311 0 l 219 0 l 139 530 l 137 530 l 137 0 l 41 0 "},"N":{"ha":427,"x_min":41,"x_max":386,"o":"m 41 0 l 41 700 l 179 700 l 286 281 l 288 281 l 288 700 l 386 700 l 386 0 l 273 0 l 141 511 l 139 511 l 139 0 l 41 0 "},"O":{"ha":400,"x_min":33,"x_max":367,"o":"m 200 -10 q 76 36 119 -10 q 33 166 33 82 l 33 166 l 33 534 q 76 664 33 618 q 200 710 119 710 l 200 710 q 324 664 281 710 q 367 534 367 618 l 367 534 l 367 166 q 324 36 367 82 q 200 -10 281 -10 l 200 -10 m 200 90 q 257 159 257 90 l 257 159 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 159 q 200 90 143 90 l 200 90 "},"P":{"ha":386,"x_min":41,"x_max":367,"o":"m 41 0 l 41 700 l 203 700 q 326 656 285 700 q 367 527 367 612 l 367 527 l 367 458 q 326 329 367 373 q 203 285 285 285 l 203 285 l 151 285 l 151 0 l 41 0 m 151 385 l 203 385 q 244 400 230 385 q 257 451 257 415 l 257 451 l 257 534 q 244 585 257 570 q 203 600 230 600 l 203 600 l 151 600 l 151 385 "},"Q":{"ha":400,"x_min":33,"x_max":394,"o":"m 365 -65 q 273 2 290 -65 l 273 2 q 200 -10 242 -10 l 200 -10 q 76 36 119 -10 q 33 166 33 82 l 33 166 l 33 534 q 76 664 33 618 q 200 710 119 710 l 200 710 q 324 664 281 710 q 367 534 367 618 l 367 534 l 367 166 q 336 51 367 96 l 336 51 q 351 38 342 41 q 377 35 360 35 l 377 35 l 394 35 l 394 -65 l 365 -65 m 200 90 q 257 159 257 90 l 257 159 l 257 541 q 200 610 257 610 l 200 610 q 143 541 143 610 l 143 541 l 143 159 q 200 90 143 90 l 200 90 "},"R":{"ha":403,"x_min":41,"x_max":380,"o":"m 41 0 l 41 700 l 204 700 q 328 661 289 700 q 367 539 367 621 l 367 539 l 367 496 q 295 358 367 387 l 295 358 l 295 356 q 352 307 335 344 q 368 208 368 270 l 368 208 l 368 85 q 370 37 368 55 q 380 0 372 18 l 380 0 l 268 0 q 260 32 262 17 q 258 86 258 47 l 258 86 l 258 214 q 243 281 258 262 q 189 300 227 300 l 189 300 l 151 300 l 151 0 l 41 0 m 151 400 l 191 400 q 241 417 224 400 q 257 474 257 434 l 257 474 l 257 528 q 244 583 257 566 q 201 600 230 600 l 201 600 l 151 600 l 151 400 "},"S":{"ha":372,"x_min":22,"x_max":350,"o":"m 184 -10 q 63 36 104 -10 q 22 166 22 81 l 22 166 l 22 206 l 126 206 l 126 158 q 183 90 126 90 l 183 90 q 226 107 211 90 q 240 160 240 123 l 240 160 q 220 238 240 204 q 146 318 200 271 l 146 318 q 51 427 78 378 q 24 536 24 475 l 24 536 q 66 665 24 619 q 188 710 108 710 l 188 710 q 308 665 267 710 q 348 534 348 619 l 348 534 l 348 505 l 244 505 l 244 541 q 230 594 244 577 q 189 610 216 610 l 189 610 q 134 543 134 610 l 134 543 q 155 472 134 505 q 229 392 175 439 l 229 392 q 324 283 298 332 q 350 168 350 234 l 350 168 q 308 36 350 82 q 184 -10 265 -10 l 184 -10 "},"T":{"ha":364,"x_min":12,"x_max":352,"o":"m 127 0 l 127 600 l 12 600 l 12 700 l 352 700 l 352 600 l 237 600 l 237 0 l 127 0 "},"U":{"ha":402,"x_min":37,"x_max":365,"o":"m 201 -10 q 79 36 121 -10 q 37 166 37 81 l 37 166 l 37 700 l 147 700 l 147 158 q 162 106 147 122 q 203 90 176 90 l 203 90 q 245 106 230 90 q 259 158 259 122 l 259 158 l 259 700 l 365 700 l 365 166 q 323 36 365 81 q 201 -10 281 -10 l 201 -10 "},"V":{"ha":382,"x_min":12,"x_max":370,"o":"m 118 0 l 12 700 l 123 700 l 195 157 l 197 157 l 269 700 l 370 700 l 264 0 l 118 0 "},"W":{"ha":557,"x_min":15,"x_max":542,"o":"m 86 0 l 15 700 l 121 700 l 170 162 l 172 162 l 224 700 l 344 700 l 396 162 l 398 162 l 447 700 l 542 700 l 471 0 l 334 0 l 284 472 l 282 472 l 232 0 l 86 0 "},"X":{"ha":406,"x_min":11,"x_max":395,"o":"m 11 0 l 138 358 l 17 700 l 133 700 l 207 474 l 209 474 l 285 700 l 389 700 l 268 358 l 395 0 l 279 0 l 199 244 l 197 244 l 115 0 l 11 0 "},"Y":{"ha":394,"x_min":9,"x_max":385,"o":"m 142 0 l 142 298 l 9 700 l 126 700 l 201 443 l 203 443 l 278 700 l 385 700 l 252 298 l 252 0 l 142 0 "},"Z":{"ha":362,"x_min":19,"x_max":341,"o":"m 19 0 l 19 98 l 223 600 l 29 600 l 29 700 l 341 700 l 341 602 l 137 100 l 341 100 l 341 0 l 19 0 "}," ":{"ha":160,"x_min":0,"x_max":0,"o":""},".":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 0 l 41 106 l 147 106 l 147 0 l 41 0 "},",":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 -120 l 77 0 l 41 0 l 41 106 l 147 106 l 147 11 l 92 -120 l 41 -120 "},":":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 381 l 41 487 l 147 487 l 147 381 l 41 381 m 41 0 l 41 106 l 147 106 l 147 0 l 41 0 "},"-":{"ha":270,"x_min":25,"x_max":245,"o":"m 25 300 l 25 400 l 245 400 l 245 300 l 25 300 "},"'":{"ha":188,"x_min":38,"x_max":150,"o":"m 64 474 l 38 700 l 150 700 l 123 474 l 64 474 "},"!":{"ha":210,"x_min":50,"x_max":160,"o":"m 64 185 l 50 408 l 50 700 l 160 700 l 160 408 l 146 185 l 64 185 m 52 0 l 52 106 l 158 106 l 158 0 l 52 0 "},"?":{"ha":363,"x_min":19,"x_max":343,"o":"m 117 185 l 117 227 q 129 298 117 264 q 171 375 140 331 l 171 375 q 220 463 207 426 q 233 541 233 500 l 233 541 q 219 594 233 577 q 178 610 205 610 l 178 610 q 137 594 151 610 q 123 541 123 577 l 123 541 l 123 465 l 19 465 l 19 534 q 60 665 19 619 q 180 710 101 710 l 180 710 q 302 665 260 710 q 343 534 343 619 l 343 534 q 327 446 343 488 q 270 350 310 403 l 270 350 q 226 279 238 307 q 213 223 213 250 l 213 223 l 213 185 l 117 185 m 112 0 l 112 106 l 218 106 l 218 0 l 112 0 "},"&":{"ha":417,"x_min":34,"x_max":397,"o":"m 156 -10 q 65 31 96 -10 q 34 150 34 72 l 34 150 l 34 223 q 53 315 34 278 q 115 369 72 352 l 115 369 l 115 371 q 58 423 76 387 q 39 514 39 458 l 39 514 l 39 527 q 80 656 39 612 q 203 700 121 700 l 203 700 l 329 700 l 329 600 l 205 600 q 164 584 178 600 q 149 532 149 568 l 149 532 l 149 489 q 166 432 149 449 q 215 415 182 415 l 215 415 l 258 415 l 258 493 l 366 493 l 366 415 l 397 415 l 397 315 l 366 315 l 366 85 q 368 37 366 55 q 378 0 370 18 l 378 0 l 268 0 q 258 55 260 22 l 258 55 l 256 55 q 215 6 238 22 q 156 -10 191 -10 l 156 -10 m 197 90 q 258 153 249 90 l 258 153 l 258 315 l 216 315 q 161 295 178 315 q 144 226 144 274 l 144 226 l 144 155 q 158 105 144 120 q 197 90 172 90 l 197 90 "},"·":{"ha":188,"x_min":41,"x_max":147,"o":"m 41 297 l 41 403 l 147 403 l 147 297 l 41 297 "},"×":{"ha":400,"x_min":40,"x_max":359,"o":"m 93 187 l 40 240 l 146 350 l 41 459 l 94 512 l 200 403 l 306 513 l 359 460 l 253 350 l 359 240 l 306 187 l 200 297 l 93 187 "},"#":{"ha":412,"x_min":16,"x_max":396,"o":"m 44 0 l 65 200 l 16 200 l 24 278 l 73 278 l 92 461 l 42 461 l 50 539 l 100 539 l 117 700 l 204 700 l 187 539 l 258 539 l 275 700 l 362 700 l 345 539 l 396 539 l 388 461 l 337 461 l 318 278 l 369 278 l 361 200 l 310 200 l 289 0 l 202 0 l 223 200 l 152 200 l 131 0 l 44 0 m 160 278 l 231 278 l 250 461 l 179 461 l 160 278 "},"@":{"ha":696,"x_min":25,"x_max":672,"o":"m 346 -60 q 104 34 183 -60 q 25 290 25 127 l 25 290 q 67 519 25 417 q 192 681 108 621 q 394 740 275 740 l 394 740 q 607 660 542 740 q 672 446 672 580 l 672 446 q 641 264 672 334 q 566 164 610 194 q 477 133 521 133 l 477 133 q 390 199 396 133 l 390 199 l 388 199 q 350 154 373 168 q 294 139 327 139 l 294 139 q 225 171 249 139 q 200 259 200 202 l 200 259 q 202 293 200 271 l 202 293 l 213 394 q 333 542 230 542 l 333 542 q 415 481 395 542 l 415 481 l 417 481 l 426 538 l 519 538 l 490 259 l 489 243 q 509 224 489 224 l 509 224 q 569 293 548 224 q 589 444 589 361 l 589 444 q 540 599 589 542 q 390 655 491 655 l 390 655 q 189 557 258 655 q 119 285 119 459 l 119 285 q 178 93 119 161 q 352 24 236 24 l 352 24 q 461 39 412 24 q 559 92 509 54 l 559 92 l 551 -4 q 455 -47 504 -35 q 346 -60 406 -60 l 346 -60 m 342 232 q 398 295 391 232 l 398 295 l 408 390 l 409 402 q 397 435 409 424 q 365 446 385 446 l 365 446 q 326 432 340 446 q 308 383 312 417 l 308 383 l 299 298 l 298 283 q 310 245 298 257 q 342 232 321 232 l 342 232 "},"/":{"ha":389,"x_min":9,"x_max":380,"o":"m 9 0 l 285 700 l 380 700 l 104 0 l 9 0 "},"+":{"ha":400,"x_min":27,"x_max":373,"o":"m 161 174 l 161 311 l 27 311 l 27 389 l 161 389 l 161 524 l 239 524 l 239 389 l 373 389 l 373 311 l 239 311 l 239 174 l 161 174 "}},"familyName":"Bebas Neue","ascender":900,"descender":-300,"underlinePosition":-100,"underlineThickness":50,"boundingBox":{"yMin":-200,"xMin":-209,"yMax":912,"xMax":810},"resolution":1000,"original_font_information":{}});
const RED = '#e11d48';
const TAU = Math.PI * 2;

/* ---------- 2D helpers (design coordinates: a 200 x 200 sketch, centre 100,104, 80 px per unit, y down) ---------- */
const U = x => (x - 100) / 80, V = y => -(y - 104) / 80, L = v => v / 80;
function svgShape(d) {
  // absolute M L H V C Q Z only
  const s = new THREE.Shape(), t = d.match(/[MLHVCQZ]|-?\d*\.?\d+/g);
  let i = 0, x = 0, y = 0, cmd = '';
  const n = () => parseFloat(t[i++]);
  while (i < t.length) {
    if (/[MLHVCQZ]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { x = n(); y = n(); s.moveTo(U(x), V(y)); cmd = 'L'; }
    else if (cmd === 'L') { x = n(); y = n(); s.lineTo(U(x), V(y)); }
    else if (cmd === 'H') { x = n(); s.lineTo(U(x), V(y)); }
    else if (cmd === 'V') { y = n(); s.lineTo(U(x), V(y)); }
    else if (cmd === 'C') { const a = n(), b = n(), c = n(), e = n(); x = n(); y = n(); s.bezierCurveTo(U(a), V(b), U(c), V(e), U(x), V(y)); }
    else if (cmd === 'Q') { const a = n(), b = n(); x = n(); y = n(); s.quadraticCurveTo(U(a), V(b), U(x), V(y)); }
    else if (cmd === 'Z') { s.closePath(); }
  }
  return s;
}
function circ(cx, cy, r) { const s = new THREE.Shape(); s.absarc(U(cx), V(cy), L(r), 0, TAU, false); return s; }
function ell(cx, cy, rx, ry, rot = 0) { const s = new THREE.Shape(); s.absellipse(U(cx), V(cy), L(rx), L(ry), 0, TAU, false, -rot * Math.PI / 180); return s; }
function rr(x, y, w, h, r) {
  const s = new THREE.Shape(), a = U(x), b = V(y), c = U(x + w), d = V(y + h), k = L(r);
  s.moveTo(a + k, b); s.lineTo(c - k, b); s.quadraticCurveTo(c, b, c, b - k); s.lineTo(c, d + k); s.quadraticCurveTo(c, d, c - k, d);
  s.lineTo(a + k, d); s.quadraticCurveTo(a, d, a, d + k); s.lineTo(a, b - k); s.quadraticCurveTo(a, b, a + k, b); return s;
}
function polyS(P) { const s = new THREE.Shape(); P.forEach(([x, y], i) => i ? s.lineTo(U(x), V(y)) : s.moveTo(U(x), V(y))); s.closePath(); return s; }
function crimpS(cx, cy, r1, r2, n) {
  const s = new THREE.Shape();
  for (let i = 0; i <= n * 2; i++) {
    const a = i / (n * 2) * TAU, r = i % 2 ? r2 : r1, x = U(cx + r * Math.cos(a)), y = V(cy + r * Math.sin(a));
    if (!i) { s.moveTo(x, y); continue; }
    const m = (i - .5) / (n * 2) * TAU, rm = (r1 + r2) / 2 + (i % 2 ? .6 : -.6);
    s.quadraticCurveTo(U(cx + rm * Math.cos(m)), V(cy + rm * Math.sin(m)), x, y);
  }
  return s;
}
function rnd(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function blobS(cx, cy, r, amp, n, seed) {
  const R = rnd(seed), P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr2 = r + (R() - .5) * amp * 2; P.push([cx + rr2 * Math.cos(a), cy + rr2 * Math.sin(a)]); }
  const s = new THREE.Shape(), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let m = mid(P[n - 1], P[0]); s.moveTo(U(m[0]), V(m[1]));
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], q = mid(a, b); s.quadraticCurveTo(U(a[0]), V(a[1]), U(q[0]), V(q[1])); }
  return s;
}
// outline points without the closing duplicate (a duplicate leaves a notch in the bevel)
function pts(shape, n = 96) { const a = shape.getPoints(n); while (a.length > 3 && a[a.length - 1].distanceTo(a[0]) < 1e-4) a.pop(); return a; }
function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; } return s / 2; }
function withHoles(outer, holes) {
  let o = pts(outer, 120); if (area(o) < 0) o = o.reverse();
  const s = new THREE.Shape(o);
  holes.forEach(h => { let p = pts(h, 96); if (area(p) > 0) p = p.reverse(); s.holes.push(new THREE.Path(p)); });
  return s;
}

/* ---------- materials ---------- */
function canvasTex(w, h, draw, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const TEX = {};
function brushTex() {
  if (TEX.brush) return TEX.brush;
  const R = rnd(7);
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) { const v = 128 + (R() - .5) * 70; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, w, 1); }
    g.lineCap = 'round';
    for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 80, a = (R() - .5) * 1.2; g.strokeStyle = R() > .5 ? '#2a2a2a' : '#e0e0e0'; g.lineWidth = .8 + R() * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.9, .9);
  return (TEX.brush = t);
}
function glowTex() {
  if (TEX.glow) return TEX.glow;
  return (TEX.glow = canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,45,94,.85)'); gr.addColorStop(.38, 'rgba(225,29,72,.42)'); gr.addColorStop(.7, 'rgba(225,29,72,.1)'); gr.addColorStop(1, 'rgba(225,29,72,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  }, true));
}
function shineTex() {
  if (TEX.shine) return TEX.shine;
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(w * .44, 0, w * .12, h);
  }, true);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.rotation = .5; t.repeat.set(.55, .55);
  return (TEX.shine = t);
}
const FIN = ['steel', 'chrome', 'gold', 'enamel', 'obsidian'];
function mats(fi, locked) {
  const P = o => new THREE.MeshPhysicalMaterial(o);
  const common = {
    cream: P({ color: '#f4efe4', roughness: .2, clearcoat: 1, clearcoatRoughness: .05, sheen: .5, sheenColor: new THREE.Color('#ffffff') }),
    dark: P({ color: '#15151a', metalness: .5, roughness: .3, clearcoat: .8 }),
    ink: P({ color: '#0b0b0e', metalness: .2, roughness: .3, clearcoat: 1, clearcoatRoughness: .05 }),
    red: P({ color: '#c8103a', roughness: .32, clearcoat: 1, clearcoatRoughness: .05 }),
    letters: P({ color: '#0d0d10', metalness: .3, roughness: .3, clearcoat: 1 }),
    glass: P({ color: '#ffffff', roughness: .04, metalness: 0, transparent: true, opacity: .18, clearcoat: 1, depthWrite: false }),
    neon: new THREE.MeshBasicMaterial({ color: '#ff3b6b', toneMapped: false }),
    neonCore: new THREE.MeshBasicMaterial({ color: '#ffe3ea', toneMapped: false }),
    edge: new THREE.MeshBasicMaterial({ color: '#ff2d5e', toneMapped: false }),
    halo: new THREE.MeshBasicMaterial({ color: '#ff2d5e', transparent: true, opacity: .28, toneMapped: false, depthWrite: false }),
    gem: P({ color: '#ff1f4b', metalness: 0, roughness: .03, clearcoat: 1, transparent: true, opacity: .72, depthWrite: false }),
    copper: P({ color: '#d98a5c', metalness: 1, roughness: .28 }),
    gold: P({ color: '#ffcf62', metalness: 1, roughness: .16 }),
    chrome: P({ color: '#f2f3f6', metalness: 1, roughness: .07 }),
    scuffed: P({ color: '#66666f', metalness: .9, roughness: .5, bumpMap: brushTex(), bumpScale: 1.2 })
  };
  if (locked) {
    const g = c => P({ color: c, metalness: .9, roughness: .45 });
    const lk = g('#3a3a42');
    return Object.assign(common, { m: lk, face: g('#1c1c21'), num: g('#55555e'), cream: g('#2c2c33'), red: g('#232328'), gold: lk, chrome: lk, copper: lk, gem: g('#2a2a30'), neon: g('#3a3a42'), neonCore: g('#4a4a52'), glass: P({ color: '#ffffff', transparent: true, opacity: .08, roughness: .2 }), locked: true, fin: 'locked' });
  }
  const f = FIN[fi] || 'chrome', M = common;
  if (f === 'steel') { M.m = P({ color: '#b7b8be', metalness: 1, roughness: .36, bumpMap: brushTex(), bumpScale: 1.4 }); M.face = M.ink; M.num = P({ color: '#dcdde2', metalness: 1, roughness: .26 }); }
  if (f === 'chrome') { M.m = M.chrome; M.face = M.ink; M.num = M.chrome; }
  if (f === 'gold') { M.m = M.gold; M.face = M.ink; M.num = M.gold; }
  if (f === 'enamel') { M.m = M.gold; M.face = M.red; M.num = M.gold; }
  if (f === 'obsidian') {
    M.m = P({ color: '#0d0d11', metalness: .35, roughness: .05, clearcoat: 1, clearcoatRoughness: .02 });
    M.face = P({ color: '#060608', metalness: .2, roughness: .1, clearcoat: 1, emissive: '#ffffff', emissiveMap: shineTex(), emissiveIntensity: .22 });
    M.num = new THREE.MeshStandardMaterial({ color: '#fff4f0', emissive: '#ff2d5e', emissiveIntensity: .55, roughness: .3 });
  }
  M.fin = f; M.glow = f === 'enamel' || f === 'obsidian'; M.edgeOn = f === 'obsidian';
  return M;
}

/* ---------- 3D parts ---------- */
const DEP = .2;
function ext(shape, depth = DEP, bevel = [.035, .03], curve = 48) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: !!bevel, bevelThickness: bevel ? bevel[0] : 0, bevelSize: bevel ? bevel[1] : 0, bevelSegments: bevel ? 6 : 0, curveSegments: curve, steps: 1 });
  g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
}
function mesh(g, m, z = 0) { const o = new THREE.Mesh(g, m); o.position.z = z; return o; }
// a body with recessed panels: the outline with holes, and a dial sitting in each hole
function panelBody(outer, holes, M, o = {}) {
  const g = new THREE.Group(), d = o.depth || DEP;
  g.add(mesh(ext(withHoles(outer, holes), d, o.bevel || [.04, .035], o.curve || 64), o.mat || M.m));
  holes.forEach((h, i) => { if (o.open && o.open[i]) return; g.add(mesh(ext(h, d * .45, [.02, .02], 48), (o.faces && o.faces[i]) || M.face, -d * .18)); });
  return g;
}
function solid(shape, M, mat, depth = DEP, bevel) { return mesh(ext(shape, depth, bevel || [.04, .035], 48), mat || M.m); }
function text3d(t, mat, depth = .05) {
  const safe = String(t).toUpperCase().split('').filter(c => FONT.data.glyphs[c]).join('') || '?';
  const g = new TextGeometry(safe, { font: FONT, size: 1, depth, curveSegments: 10, bevelEnabled: true, bevelThickness: depth * .35, bevelSize: .03, bevelSegments: 3 });
  g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, 0);
  const m = new THREE.Mesh(g, mat); m.userData.w = b.max.x - b.min.x; m.userData.h = b.max.y - b.min.y; return m;
}
// fit text into a box given in sketch coordinates
function textIn(t, mat, cx, cy, w, h, z = .09, depth = .05) {
  const m = text3d(t, mat, depth), k = Math.min(L(w) / m.userData.w, L(h) / m.userData.h);
  m.scale.set(k, k, 1); m.position.set(U(cx), V(cy), z); return m;
}
function num(t, M, cx, cy, w, h, z = .075) {
  const g = new THREE.Group(), m = textIn(t, M.num, cx, cy, w, h, z, .06); g.add(m);
  if (M.fin === 'obsidian') { const q = glowPlane(L(w) * 1.5, L(h) * 1.6, .55); q.position.set(U(cx), V(cy), z - .02); g.add(q); }
  return g;
}
function tube(P, r, mat, closed = false, seg = 64) {
  const c = new THREE.CatmullRomCurve3(P.map(([x, y, z = 0]) => new THREE.Vector3(U(x), V(y), z)), closed);
  return new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 12, closed), mat);
}
function bar(x1, y1, x2, y2, w, mat, z) {
  const dx = U(x2) - U(x1), dy = V(y2) - V(y1), l = Math.hypot(dx, dy), b = new THREE.Mesh(new THREE.BoxGeometry(l, L(w), .02), mat);
  b.position.set((U(x1) + U(x2)) / 2, (V(y1) + V(y2)) / 2, z); b.rotation.z = Math.atan2(dy, dx); return b;
}
function sphere(cx, cy, r, mat, z = 0, sy = 1, sz = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(L(r), 32, 20), mat); m.position.set(U(cx), V(cy), z); m.scale.set(1, sy, sz); return m; }
function glowPlane(w, h, op = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, toneMapped: false, opacity: op }));
  m.renderOrder = -1; return m;
}
function screw(cx, cy, M, z) { const s = new THREE.Mesh(new THREE.CylinderGeometry(L(3.4), L(3.4), .03, 6), M.m); s.rotation.x = Math.PI / 2; s.position.set(U(cx), V(cy), z); return s; }

/* ---------- cream: a 2.5D pool with a wavy surface, like the tanks ---------- */
function wavePoly(clip, level, w) {
  // clip: array of Vector2 (unit coords). keep the part below y = w(x)
  const out = [], n = clip.length, inside = p => p.y <= w(p.x), cross = (a, b) => { let lo = 0, hi = 1; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2, x = a.x + (b.x - a.x) * m, y = a.y + (b.y - a.y) * m; if ((y <= w(x)) === inside(a)) lo = m; else hi = m; } const m = (lo + hi) / 2; return new THREE.Vector2(a.x + (b.x - a.x) * m, a.y + (b.y - a.y) * m); };
  let start = -1; for (let i = 0; i < n; i++) if (inside(clip[i])) { start = i; break; }
  if (start < 0) return null;
  let exitP = null;
  for (let k = 0; k < n; k++) {
    const a = clip[(start + k) % n], b = clip[(start + k + 1) % n], ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia && !ib) { exitP = cross(a, b); out.push(exitP); }
    if (!ia && ib) {
      const en = cross(a, b);
      if (exitP) { const steps = 24; for (let s = 1; s < steps; s++) { const x = exitP.x + (en.x - exitP.x) * s / steps; out.push(new THREE.Vector2(x, w(x))); } }
      out.push(en); exitP = null;
    }
  }
  return out.length > 2 ? new THREE.Shape(out) : null;
}
// st: {p: phase 0..1, splash: 0..1, swirl: -1..1}
function creamPool(clipShape, levelFrac, M, z, depth = .035) {
  const clip = pts(clipShape, 120); if (area(clip) < 0) clip.reverse();
  let lo = 1e9, hi = -1e9; clip.forEach(p => { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); });
  const level = lo + (hi - lo) * levelFrac, o = new THREE.Mesh(new THREE.BufferGeometry(), M.cream); o.position.z = z;
  const upd = st => {
    const ph = (st.p || 0) * TAU, sp = st.splash || 0, sw = st.swirl || 0, A = .022 + sp * .07, w = x => level + A * Math.sin(x * 5.5 + ph) + A * .55 * Math.sin(x * 9 - ph * 2) + sp * .05 * Math.sin(x * 14 + ph * 3) - sw * .35 * x;
    const s = wavePoly(clip, level, w); if (!s) { o.visible = false; return; }
    o.visible = true; const g = ext(s, depth, [.015, .012], 12); o.geometry.dispose(); o.geometry = g;
  };
  upd({ p: 0 }); o.userData.tick = upd; o.userData.anim = 1; return o;
}

/* ---------- the designs ---------- */
const DROP = 'M100 22C100 22 150 86 150 122C150 150 128 172 100 172C72 172 50 150 50 122C50 86 100 22 100 22Z';
function scaleAbout(shape, k, cx, cy) { const s = new THREE.Shape(); pts(shape, 120).forEach((p, i) => { const x = U(cx) + (p.x - U(cx)) * k, y = V(cy) + (p.y - V(cy)) * k; i ? s.lineTo(x, y) : s.moveTo(x, y); }); s.closePath(); return s; }
const CREAM_LV = [.16, .28, .4, .5, .62];

const DES = {};
DES.droplet = (M, o) => {
  const g = new THREE.Group(), out = svgShape(DROP), hole = scaleAbout(out, .78, 100, 122);
  g.add(panelBody(out, [hole], M));
  g.add(creamPool(hole, CREAM_LV[o.fi] ?? .3, M, .0));
  g.add(num(o.num, M, 100, 126, 58, 38, .07));
  return { g, edge: out };
};
DES.egg = (M, o) => {
  const g = new THREE.Group();
  const shell = svgShape('M54 108L64 98L74 110L84 96L94 108L104 94L114 108L124 96L134 110L146 102C148 154 128 176 100 176C72 176 54 154 54 108Z');
  const top = svgShape('M58 70C58 26 142 26 142 70L132 60L122 72L112 58L102 70L92 58L82 72L72 60Z');
  const pool = sphere(100, 106, 42, M.cream, -.02, .24, .5); pool.userData.tick = st => { const s = st.splash || 0; pool.position.y = V(106) + Math.sin((st.p || 0) * TAU) * .02 + s * .04 * Math.sin((st.p || 0) * TAU * 3); pool.scale.y = .24 + .03 * Math.sin((st.p || 0) * TAU * 2) + s * .1; }; pool.userData.anim = 1;
  g.add(pool);
  g.add(panelBody(shell, [circ(100, 144, 23)], M));
  const tp = solid(top, M); const tg = new THREE.Group(); tg.add(tp); tg.position.set(-L(4), L(16), .02); tg.rotation.z = .28; g.add(tg);
  g.add(num(o.num, M, 100, 144, 30, 26));
  return { g, edge: shell };
};
DES.tally = (M, o) => {
  const g = new THREE.Group(), out = rr(22, 54, 156, 96, 12);
  g.add(panelBody(out, [rr(110, 68, 58, 68, 9)], M));
  [[32, 64], [168, 64], [32, 140], [168, 140]].forEach(([x, y]) => g.add(screw(x, y, M, .15)));
  const groups = [1, 2, 2, 3, 3][o.fi] || 2, gm = M.locked ? M.face : M.fin === 'obsidian' ? M.edge : M.dark;
  for (let j = 0; j < groups; j++) { const x = 36 + j * 22; for (let i = 0; i < 4; i++) g.add(bar(x + i * 4.2, 78, x + i * 4.2, 128, 2.6, gm, .148)); g.add(bar(x - 3, 122, x + 16, 84, 2.6, gm, .152)); }
  g.add(num(o.num, M, 139, 102, 46, 40));
  return { g, edge: out };
};
DES.coins = (M, o) => {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(L(2.4), L(2.4), L(190), 16), M.locked ? M.dark : M.red); cord.position.set(0, V(100), -.02); g.add(cord);
  [[34, 18], [168, 18]].forEach(([cy, r]) => { g.add(panelBody(circ(100, cy, r), [rr(94.5, cy - 5.5, 11, 11, 1.5)], M, { open: [1] })); });
  const big = circ(100, 101, 44); g.add(panelBody(big, [circ(100, 101, 33)], M));
  g.add(num(o.num, M, 100, 101, 46, 32));
  return { g, edge: big };
};
DES.cap = (M, o) => {
  const g = new THREE.Group(), out = crimpS(100, 104, 70, 61, 22);
  g.add(panelBody(out, [circ(100, 104, 52)], M));
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; g.add(sphere(100 + 45 * Math.cos(a), 104 + 45 * Math.sin(a), 1.5, M.locked ? M.m : M.cream, .06)); }
  g.add(num(o.num, M, 100, 98, 62, 44));
  g.add(textIn('DAILY', M.locked ? M.m : M.cream, 100, 128, 26, 7, .06, .02));
  return { g, edge: out };
};
DES.lava = (M, o) => {
  const g = new THREE.Group(), cap = rr(72, 30, 56, 140, 28);
  g.add(mesh(ext(scaleAbout(cap, .9, 100, 100), .1, [.02, .02]), M.locked ? M.face : new THREE.MeshPhysicalMaterial({ color: '#5a0718', roughness: .2, clearcoat: 1 }), -.04));
  const blobs = [[92, 58, 10, 0], [111, 80, 12, .3], [90, 140, 14, .6], [114, 152, 7, .15]].map(([x, y, r, ph]) => { const s = sphere(x, y, r, M.cream, .01, 1.15, .7); s.userData.y0 = s.position.y; s.userData.ph = ph; s.userData.tick = st => { const p = ((st.p || 0) + ph) * TAU; s.position.y = s.userData.y0 + Math.sin(p) * .05 + (st.splash || 0) * .06 * Math.sin(p * 3); s.scale.y = 1.15 + .12 * Math.sin(p * 2); }; s.userData.anim = 1; return s; });
  blobs.forEach(b => g.add(b));
  g.add(mesh(ext(cap, .26, [.03, .03]), M.glass, .0));
  [rr(66, 20, 68, 18, 7), rr(66, 162, 68, 18, 7)].forEach(s => g.add(solid(s, M, M.m, .3)));
  g.add(panelBody(rr(62, 92, 76, 34, 9), [rr(68, 97, 64, 24, 6)], M, { depth: .32 }));
  g.add(num(o.num, M, 100, 109, 44, 17, .13));
  return { g, edge: cap };
};
DES.liquid = (M, o) => {
  const g = new THREE.Group(), out = blobS(100, 104, 62, 8, 13, 4);
  g.add(panelBody(out, [circ(100, 104, 34)], M));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(L(45), L(2.2), 12, 96), M.m); ring.position.set(0, V(104), .135); g.add(ring);
  g.add(num(o.num, M, 100, 104, 44, 34));
  return { g, edge: out };
};
DES.neon = (M, o) => {
  const g = new THREE.Group(), out = rr(16, 44, 168, 116, 14);
  g.add(panelBody(out, [rr(27, 55, 146, 94, 8)], M, { faces: [M.locked ? M.face : M.ink] }));
  [[58, 44], [142, 44]].forEach(([x, y]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, L(30), 8), M.dark); w.position.set(U(x), V(y - 15), -.02); g.add(w); });
  const t = String(o.num), tw = t.length > 2 ? 104 : t.length > 1 ? 80 : 44;
  if (!M.locked) { const q = glowPlane(L(150), L(90), .8); q.position.set(0, V(98), .02); g.add(q); }
  g.add(textIn(t, M.neon, 100, 96, tw, 52, .06, .03));
  g.add(textIn(t, M.neonCore, 100, 96, tw * .985, 50, .08, .006));
  g.add(textIn('NIGHT SESSIONS', M.neon, 100, 134, 64, 6.5, .06, .01));
  return { g, edge: out };
};
DES.melt = (M, o) => {
  const g = new THREE.Group(), body = svgShape('M56 58H144C144 90 140 108 132 120C128 140 136 150 128 162C122 170 118 150 114 172C110 182 104 158 98 176C92 186 90 156 82 166C74 174 72 140 68 128C60 110 56 90 56 58Z');
  const pud = mesh(ext(ell(100, 177, 70, 9), .06, [.02, .02]), M.m, -.06); g.add(pud);
  g.add(panelBody(body, [circ(100, 100, 24)], M));
  g.add(mesh(ext(ell(100, 59, 43, 6), .02, [.01, .01]), M.dark, .13));
  g.add(tube([[58, 70], [40, 74], [36, 100], [44, 120], [52, 132]], .045, M.m));
  g.add(tube([[142, 70], [160, 72], [166, 96], [160, 112], [152, 120]], .045, M.m));
  g.add(num(o.num, M, 100, 100, 32, 28));
  return { g, edge: body };
};
DES.tags = (M, o) => {
  const g = new THREE.Group();
  const back = new THREE.Group(); back.add(solid(rr(40, 62, 58, 92, 16), M, M.locked ? M.m : M.scuffed, .14)); back.position.z = -.12;
  back.rotation.z = .21; back.position.x = -.03; g.add(back);
  const front = new THREE.Group(), tag = rr(80, 56, 62, 98, 17);
  front.add(panelBody(tag, [rr(90, 84, 42, 58, 10), circ(111, 68, 4.2)], M, { open: [0, 1] }));
  front.add(mesh(ext(rr(90, 84, 42, 58, 10), .09, [.02, .02]), M.face, -.04));
  front.add(num(o.num, M, 111, 113, 34, 40));
  front.rotation.z = -.12; front.position.set(.02, .02, .03); g.add(front);
  for (let i = 0; i <= 18; i++) { const t = i / 18, x = 44 + 112 * t, y = 20 + 58 * t * (1 - t) * 1.65; g.add(sphere(x, y, 2.6, M.m, -.05)); }
  return { g, edge: tag, edgeG: front };
};
DES.ring = (M, o) => {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(L(54), L(10), 32, 128), M.m); band.position.set(0, V(118), 0); band.scale.z = 1.3; g.add(band);
  const top = rr(62, 22, 76, 54, 16);
  g.add(panelBody(top, [rr(71, 30, 58, 38, 11)], M, { depth: .3 }));
  g.add(num(o.num, M, 100, 49, 44, 26, .12));
  if (o.name) g.add(textIn(o.name, M.locked ? M.m : M.letters, 100, 171, Math.min(70, o.name.length * 8), 8, .175, .02));
  return { g, edge: top, glowOp: .45 };
};
DES.tank = (M, o) => {
  const g = new THREE.Group(), t = rr(66, 20, 68, 114, 28);
  g.add(solid(t, M, M.m, .3));
  g.add(mesh(ext(withHoles(rr(72, 26, 56, 102, 23), [rr(74.5, 28.5, 51, 97, 21)]), .02, null), M.locked ? M.face : M.dark, .195));
  g.add(tube([[74, 96], [86, 90], [100, 96], [114, 102], [126, 96]], .012, M.locked ? M.face : M.dark).translateZ(.195));
  for (let i = 0; i < 4; i++) g.add(bar(80, 46 + i * 16, 86, 46 + i * 16, 1.6, M.locked ? M.face : M.dark, .2));
  g.add(panelBody(rr(44, 134, 112, 38, 6), [rr(56, 141, 88, 24, 4)], M, { mat: M.dark }));
  g.add(num(o.num, M, 100, 153, 60, 21));
  return { g, edge: t };
};
DES.spoon = (M, o) => {
  const g = new THREE.Group();
  g.add(mesh(ext(polyS([[62, 8], [80, 62], [95, 54], [84, 8]]), .05, [.01, .01]), M.locked ? M.dark : M.red, -.06));
  g.add(mesh(ext(polyS([[112, 8], [94, 54], [107, 62], [128, 8]]), .05, [.01, .01]), M.locked ? M.dark : new THREE.MeshPhysicalMaterial({ color: '#9c0f2e', roughness: .35, clearcoat: 1 }), -.07));
  g.add(tube([[90, 56], [86, 74], [70, 90], [78, 112], [96, 120], [106, 124]], .05, M.m, false, 80));
  const bowl = ell(116, 146, 23, 31, -20), face = ell(116, 146, 15.5, 22, -20);
  g.add(panelBody(bowl, [face], M));
  g.add(num(o.num, M, 116, 147, 22, 24));
  return { g, edge: bowl };
};
DES.puzzle = (M, o) => {
  const g = new THREE.Group(), out = circ(100, 104, 62);
  const med = () => { const m = panelBody(out, [circ(100, 104, 47)], M); return m; };
  const off = new THREE.Vector3(L(10), -L(10), .04);
  const A = med(), B = med();
  const cx = U(100), cy = V(104);
  const clipA = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), cx), new THREE.Plane(new THREE.Vector3(0, 1, 0), -cy)];
  const clipB = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -(cx + off.x)), new THREE.Plane(new THREE.Vector3(0, -1, 0), cy + off.y)];
  const clipMats = (grp, planes, inter) => grp.traverse(x => { if (x.material) { x.material = x.material.clone(); x.material.clippingPlanes = planes; x.material.clipIntersection = inter; x.material.clipShadows = true; } });
  clipMats(A, clipA, true); clipMats(B, clipB, false); B.position.copy(off);
  const locA = clipA.map(p => p.clone()), locB = clipB.map(p => p.clone());
  g.userData.tick = () => { const mw = g.matrixWorld; locA.forEach((p, i) => clipA[i].copy(p).applyMatrix4(mw)); locB.forEach((p, i) => clipB[i].copy(p).applyMatrix4(mw)); };
  g.add(A, B);
  const seam = M.locked ? M.face : M.dark;
  const sv = tube([[100, 40], [100, 58], [92, 64], [94, 74], [100, 78], [100, 104]], .016, seam, false, 40); sv.position.z = .145; g.add(sv);
  const sh = tube([[38, 104], [56, 104], [62, 96], [72, 96], [78, 104], [100, 104]], .016, seam, false, 40); sh.position.z = .145; g.add(sh);
  g.add(num(o.num, M, 96, 100, 50, 36, .12));
  return { g, edge: out };
};
DES.cup = (M, o) => {
  const g = new THREE.Group(), cup = svgShape('M56 96H144C144 128 126 146 100 146C74 146 56 128 56 96Z');
  g.add(solid(rr(64, 166, 72, 15, 4), M, M.m, .3));
  g.add(solid(svgShape('M92 144H108L113 168H87Z'), M, M.m, .18));
  g.add(panelBody(cup, [rr(79, 106, 42, 30, 8)], M, { depth: .3 }));
  g.add(tube([[58, 104], [40, 104], [36, 124], [48, 134], [64, 132]], .04, M.m));
  g.add(tube([[142, 104], [160, 104], [164, 124], [152, 134], [136, 132]], .04, M.m));
  const sw = new THREE.Group(); [[92, 46, 12], [79, 38, 11], [66, 29, 10], [54, 20, 9]].forEach(([y, rx, ry]) => { const s = sphere(100, y, rx, M.cream, 0, ry / rx, .9); sw.add(s); });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(L(10), L(22), 24), M.cream); tip.position.set(U(100), V(38), 0); sw.add(tip);
  sw.userData.tick = st => { const p = (st.p || 0) * TAU, s = st.splash || 0; sw.rotation.z = Math.sin(p) * .025 + s * .08 * Math.sin(p * 4); sw.scale.y = 1 + .015 * Math.sin(p * 2) + s * .05; }; sw.userData.anim = 1;
  g.add(sw);
  g.add(num(o.num, M, 100, 121, 32, 22, .16));
  return { g, edge: cup };
};
DES.shatter = (M, o) => {
  const g = new THREE.Group(), out = circ(100, 104, 62);
  g.add(panelBody(out, [circ(100, 104, 47)], M));
  const gap = M.locked ? M.face : M.dark, seam = M.fin === 'obsidian' ? M.edge : M.gold;
  [[100, 42], [156, 80], [150, 146], [86, 166], [44, 128], [52, 64]].forEach(([x, y]) => { g.add(bar(100, 104, x, y, 3.4, gap, .148)); if (!M.locked) g.add(bar(100, 104, x, y, 1.1, seam, .156)); });
  g.add(num(o.num, M, 100, 104, 50, 38, .14));
  return { g, edge: out };
};
DES.patina = (M, o) => {
  const g = new THREE.Group(), out = circ(100, 104, 62), tier = o.fi || 0;
  let mat = M.copper;
  if (!M.locked) {
    const R = rnd(9), cnt = [3, 6, 9, 13][tier] || 3;
    const tex = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#d98a5c'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < cnt; i++) { const a = R() * TAU, r = .55 + R() * .4, x = w / 2 + Math.cos(a) * r * w * .42, y = h / 2 + Math.sin(a) * r * h * .42, s = 30 + R() * 50; const gr = c.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, '#4fb39a'); gr.addColorStop(.7, 'rgba(79,179,154,.8)'); gr.addColorStop(1, 'rgba(79,179,154,0)'); c.fillStyle = gr; c.beginPath(); for (let k = 0; k < 14; k++) { const aa = k / 14 * TAU, rr2 = s * (.7 + R() * .4); c.lineTo(x + Math.cos(aa) * rr2, y + Math.sin(aa) * rr2); } c.fill(); }
    }, true);
    tex.repeat.set(1 / 1.7, 1 / 1.7); tex.offset.set(.5, .5 - V(104) / 1.7);
    mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: tex, metalness: .75, roughness: .4 });
  }
  const P = Object.assign({}, M, { m: mat, face: mat });
  g.add(panelBody(out, [circ(100, 104, 44)], P, { faces: [mat] }));
  const ink = M.locked ? M.m : new THREE.MeshPhysicalMaterial({ color: '#6e3417', metalness: .6, roughness: .45 });
  g.add(textIn(o.num, ink, 100, 98, 30, 36, .06));
  g.add(textIn(o.num === '1' ? 'YEAR' : 'YEARS', ink, 100, 126, 26, 7, .06, .02));
  if (tier >= 3 && !M.locked) { const rim = new THREE.Mesh(new THREE.TorusGeometry(L(62), L(3.4), 16, 128), M.gold); rim.position.set(0, V(104), .02); g.add(rim); const q = glowPlane(3.2, 3.2, .6); q.position.set(0, V(104), -.3); g.add(q); }
  return { g, edge: null, noGlow: true, back: out };
};
const TK = {
  og: ['FOUNDER', '2026', '#e8b84a', '#3a2606'], w26: ['WINTER POUR', 'DEC 2026', '#1b1b22', '#ff4d6d'], ny27: ['NEW YEAR', '1 JAN 2027', '#d0153f', '#fffaf0'],
  v27: ['VALENTINE', '14 FEB 2027', '#f4efe4', '#c8103a'], ev: ['EVENT', '', '#16161c', '#ff4d6d']
};
DES.tk = (M, o) => {
  const g = new THREE.Group(), k = TK[o.kind] || TK.ev, title = (o.kind === 'ev' ? o.name : k[0]) || 'EVENT', sub = (o.kind === 'ev' ? o.sub : k[1]) || '';
  const sh = svgShape('M24 60H108C108 67 113 72 120 72C127 72 132 67 132 60H176V140H132C132 133 127 128 120 128C113 128 108 133 108 140H24Z');
  let hsh = 0; for (const c of title + sub) hsh = (hsh * 31 + c.charCodeAt(0)) % 9973;
  const tex = canvasTex(1024, 512, (c, w, h) => {
    const X = x => (x - 24) / 152 * w, Y = y => (y - 60) / 80 * h;
    c.fillStyle = M.locked ? '#2c2c33' : k[2]; c.fillRect(0, 0, w, h);
    if (!M.locked) { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
    const ink = M.locked ? '#4a4a52' : k[3]; c.strokeStyle = ink; c.globalAlpha = .55; c.lineWidth = 4; c.strokeRect(X(32), Y(68), X(102) - X(32), Y(132) - Y(68)); c.globalAlpha = 1;
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = 150; c.font = fs + 'px "Bebas Neue", Impact, sans-serif'; while (c.measureText(title).width > X(98) - X(36) && fs > 40) { fs -= 6; c.font = fs + 'px "Bebas Neue", Impact, sans-serif'; }
    c.fillText(title, X(67), Y(94));
    c.font = '600 46px "Barlow Condensed", sans-serif'; c.globalAlpha = .85; c.fillText(sub, X(67), Y(116)); c.globalAlpha = 1;
    c.save(); c.translate(X(150), Y(100)); c.rotate(-Math.PI / 2); c.font = '84px "Bebas Neue", Impact, sans-serif'; c.fillText('NO ' + String(hsh).padStart(4, '0'), 0, 0); c.restore();
    c.fillStyle = 'rgba(0,0,0,.45)'; for (let y = Y(76); y < Y(126); y += 26) { c.beginPath(); c.arc(X(120), y, 5, 0, TAU); c.fill(); }
  }, true);
  tex.repeat.set(1 / L(152), 1 / L(80)); tex.offset.set(-U(24) / L(152), -V(140) / L(80));
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .5, clearcoat: .5, clearcoatRoughness: .3 });
  const side = new THREE.MeshPhysicalMaterial({ color: M.locked ? '#2c2c33' : k[2], roughness: .6 });
  const m = new THREE.Mesh(ext(sh, .05, [.012, .012], 24), [mat, side]); g.add(m);
  g.rotation.z = .14;
  return { g, edge: null, noGlow: true, back: sh, backRot: .14 };
};
DES.key = (M, o) => {
  const g = new THREE.Group(), bow = circ(54, 100, 30);
  const holes = [[54, 91], [63, 100], [54, 109], [45, 100]].map(([x, y]) => circ(x, y, 7)).concat([circ(54, 100, 4.5)]);
  g.add(mesh(ext(withHoles(bow, holes), .16, [.035, .03]), M.m));
  [rr(80, 94, 96, 12, 3), rr(84, 88, 9, 24, 2), rr(97, 88, 6, 24, 2), rr(150, 105, 10, 23, 2), rr(164, 105, 10, 15, 2)].forEach(s => g.add(mesh(ext(s, .12, [.025, .02]), M.m)));
  g.rotation.z = .56;
  const wrap = new THREE.Group(); wrap.add(g);
  if (o.found) wrap.add(textIn(o.name || 'SECRET', M.gold, 128, 172, Math.min(90, (o.name || 'SECRET').length * 10), 12, .1, .03));
  else wrap.add(textIn('?', M.locked ? M.m : M.num, 140, 62, 20, 26, .1));
  return { g: wrap, edge: o.found ? null : bow, edgeG: g, back: bow, backRot: .56 };
};
DES.ruby = (M, o) => {
  const g = new THREE.Group(), gem = polyS([[54, 72], [80, 44], [120, 44], [146, 72], [100, 176]]);
  g.add(creamPool(scaleAbout(gem, .82, 100, 100), .45, M, -.02, .05));
  const m = new THREE.Mesh(ext(gem, .22, [.09, .07], 2), M.gem); m.geometry.computeVertexNormals(); g.add(m);
  [[[54, 72], [146, 72]], [[80, 44], [92, 72]], [[120, 44], [108, 72]], [[92, 72], [100, 176]], [[108, 72], [100, 176]]].forEach(([a, b]) => g.add(bar(a[0], a[1], b[0], b[1], .9, new THREE.MeshBasicMaterial({ color: '#ffd0da', transparent: true, opacity: M.locked ? .1 : .4, toneMapped: false }), .2)));
  g.add(textIn('#1', M.locked ? M.m : new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .25 }), 100, 58, 26, 16, .2, .03));
  return { g, edge: gem, forceGlow: true };
};

/* ---------- old award names, so pinned awards and links keep working ---------- */
const LEGACY = { first: 'droplet.0.1', wk: 'coins.0.7', mo: 'coins.1.30', cent: 'egg.3.100', ten: 'liquid.1.1', duel: 'tags.0.1', glad: 'tags.1.5', crew: 'puzzle.0.1', og: 'tk.og', win: 'tk.w26', ny: 'tk.ny27', val: 'tk.v27', pduel: 'tags.0.1', pcrew: 'puzzle.0.1', ev: 'tk.ev' };
function parse(des) {
  des = LEGACY[des] || des || 'droplet.1.1';
  const [f, a, b] = String(des).split('.');
  if (f === 'tk') return { f, kind: a || 'ev' };
  if (f === 'key') return { f, found: a === '1' };
  if (f === 'ruby') return { f, fi: 4 };
  return { f: DES[f] ? f : 'droplet', fi: +a || 0, num: b || '1' };
}

function edgeLight(shape, M) {
  // a light that runs around the outline; tick moves it
  const P = pts(shape, 160); if (area(P) < 0) P.reverse();
  const g = new THREE.Group(), core = new THREE.Mesh(new THREE.BufferGeometry(), M.edge), halo = new THREE.Mesh(new THREE.BufferGeometry(), M.halo);
  g.add(core, halo); g.position.z = .13;
  const upd = st => {
    const n = P.length, o = Math.floor(((st.p || 0) % 1) * n), len = Math.floor(n * .28), arr = [];
    for (let i = 0; i <= len; i++) { const p = P[(o + i) % n]; arr.push(new THREE.Vector3(p.x * 1.005, p.y * 1.005, 0)); }
    const c = new THREE.CatmullRomCurve3(arr);
    core.geometry.dispose(); halo.geometry.dispose();
    core.geometry = new THREE.TubeGeometry(c, 60, .013, 8, false); halo.geometry = new THREE.TubeGeometry(c, 60, .045, 8, false);
  };
  upd({ p: .1 }); g.userData.tick = upd; g.userData.anim = 1; return g;
}

function build(design, opts = {}) {
  const locked = !!opts.locked, sp = parse(design), M = mats(sp.f === 'ruby' ? 4 : sp.fi, locked);
  const o = Object.assign({}, sp, { name: opts.name, sub: opts.sub });
  if (sp.f === 'tk') { o.name = (opts.name || '').toUpperCase(); o.sub = (opts.sub || '').toUpperCase(); }
  if (sp.f === 'key') { o.name = (opts.name || '').toUpperCase(); if (!sp.found) Object.assign(M, mats(4, locked)); else Object.assign(M, mats(2, locked)); }
  if (locked && sp.num) o.num = sp.num;
  const r = DES[sp.f](M, o), root = new THREE.Group(); root.add(r.g);
  const glow = !locked && !r.noGlow && (M.glow || r.forceGlow);
  if (glow) { const b = new THREE.Box3().setFromObject(r.g), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); const q = glowPlane(s.x * 1.9, s.y * 1.6, (r.glowOp || 1) * (M.fin === 'obsidian' || r.forceGlow ? 1 : .75)); q.position.set(c.x, c.y, -.45); root.add(q); }
  if (!locked && M.edgeOn && r.edge) { const e = edgeLight(r.edge, M); (r.edgeG || r.g).add(e); }
  // engraved back, the shape of the award
  if (opts.back) {
    const bsh = r.back || r.edge;
    if (bsh) {
      const P0 = pts(bsh, 120); let cx = 0, cy = 0; P0.forEach(p => { cx += p.x; cy += p.y; }); cx /= P0.length; cy /= P0.length;
      const k = .86, bs = new THREE.Shape(P0.map(p => new THREE.Vector2(cx + (p.x - cx) * k, cy + (p.y - cy) * k)));
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; bs.getPoints(120).forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
      const bw = x1 - x0, bh = y1 - y0, W = 1024, H = Math.max(256, Math.round(1024 * bh / bw));
      const bt = canvasTex(W, H, (g, W2, H2) => {
        const bg = g.createRadialGradient(W2 * .35, H2 * .3, 20, W2 / 2, H2 / 2, Math.max(W2, H2) * .75); bg.addColorStop(0, '#f3f4f7'); bg.addColorStop(.55, '#c9ccd3'); bg.addColorStop(1, '#8e929b'); g.fillStyle = bg; g.fillRect(0, 0, W2, H2);
        const lines = (opts.back || []).filter(Boolean), mw = W2 * .72, fit = (t, px) => { let f = px; g.font = f + 'px "Bebas Neue", Impact, sans-serif'; while (g.measureText(t).width > mw && f > 22) { f -= 4; g.font = f + 'px "Bebas Neue", Impact, sans-serif'; } return f; };
        const base = Math.min(W2, H2 * 1.3), sizes = lines.map((l, i) => fit(l, Math.round(base * (i === 0 ? .14 : .08)))), gap = base * .025, total = sizes.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
        let y = H2 / 2 - total / 2; g.textAlign = 'center'; g.textBaseline = 'top';
        lines.forEach((l, i) => { g.font = sizes[i] + 'px "Bebas Neue", Impact, sans-serif'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(l, W2 / 2, y + 3); g.fillStyle = i === 0 ? '#121317' : '#2a2c32'; g.fillText(l, W2 / 2, y); if (i === 0 && lines.length > 1) { g.fillStyle = RED; g.fillRect(W2 / 2 - 50, y + sizes[i] + gap / 2 - 3, 100, 6); } y += sizes[i] + gap; });
      }, true);
      bt.repeat.set(-1 / bw, 1 / bh); bt.offset.set(x1 / bw, -y0 / bh);
      const bp = new THREE.Mesh(new THREE.ShapeGeometry(bs, 64), new THREE.MeshPhysicalMaterial({ map: bt, metalness: .55, roughness: .34, bumpMap: bt, bumpScale: -.8, envMapIntensity: .55, clearcoat: .4, color: locked ? '#5a5a62' : '#ffffff', side: THREE.BackSide }));
      const box = new THREE.Box3().setFromObject(r.g); bp.position.z = box.min.z - .006;
      const holder = new THREE.Group(); holder.add(bp); if (r.backRot) holder.rotation.z = r.backRot; root.add(holder);
    }
  }
  root.scale.z = .55;
  if (!locked && M.fin === 'obsidian') { const sh = shineTex(); root.userData.anim = 1; r.g.userData.shine = 1; root.add(Object.assign(new THREE.Object3D(), { userData: { tick: st => { sh.offset.set(((st.p || 0) * 1.6) % 1.6 - .8, 0); } } })); }
  const ticks = []; let anim = !!root.userData.anim; root.traverse(x => { if (x.userData.tick) ticks.push(x.userData.tick); if (x.userData.anim) anim = true; });
  root.userData.anim = anim;
  root.userData.tick = st => ticks.forEach(f => f(st));
  root.userData.mat = sp.f === 'tk' ? 'paper' : sp.f === 'ruby' ? 'glass' : M.fin;
  root.userData.dispose = () => root.traverse(x => { if (x.geometry) x.geometry.dispose(); });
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


/** Render a still of an award, or a strip of frames for the idle wave. Returns a promise of a blob URL. */
function thumb(design, opts = {}) {
  const size = opts.size || 360, n = opts.frames || 1, { r, env } = shared(), { sc, cam } = stage(env);
  r.setPixelRatio(1); r.setSize(size, size, false); r.setClearColor(0, 0);
  const g = build(design, opts); sc.add(g);
  let out = r.domElement;
  if (n > 1) {
    out = document.createElement('canvas'); out.width = size * n; out.height = size; const cx = out.getContext('2d');
    for (let i = 0; i < n; i++) { g.userData.tick({ p: i / n }); g.updateMatrixWorld(true); g.userData.tick({ p: i / n }); r.render(sc, cam); cx.drawImage(r.domElement, i * size, 0); }
  } else { g.userData.tick({ p: opts.p ?? .1 }); g.updateMatrixWorld(true); g.userData.tick({ p: opts.p ?? .1 }); r.render(sc, cam); }
  return new Promise(res => out.toBlob(b => { g.userData.dispose(); res(URL.createObjectURL(b)); }, 'image/png'));
}

/* ---------- tap sound, by material ---------- */
let AC = null;
function ding(kind) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime, out = AC.createGain(); out.gain.value = .22; out.connect(AC.destination);
    if (kind === 'paper') {
      const b = AC.createBuffer(1, AC.sampleRate * .08, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const s = AC.createBufferSource(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; s.buffer = b; s.connect(f); f.connect(out); s.start(t); return;
    }
    const P = { steel: [520, [1, 2.76, 5.4], .7], chrome: [880, [1, 2.76, 5.4], 1.1], gold: [700, [1, 2.4, 4.9], 1.3], enamel: [620, [1, 2.4, 4.9], .9], obsidian: [1500, [1, 2.9, 6.1], .8], glass: [1900, [1, 2.7, 5.8], 1], locked: [300, [1, 2.3], .3], copper: [440, [1, 2.5], .8] }[kind] || [800, [1, 2.7], 1];
    P[1].forEach((h, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = P[0] * h * (1 + (Math.random() - .5) * .01); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5 / (i + 1), t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + P[2] / (i + 1)); o.connect(g); g.connect(out); o.start(t); o.stop(t + P[2] + .05); });
  } catch (_) {}
}

/** Live viewer: the cream moves like a tank; drag to spin (the cream swirls), tap for a splash. Returns {dispose}. */
function viewer(el, design, opts = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(envScene(), .03).texture, { sc, cam } = stage(env);
  const g = build(design, Object.assign({ back: opts.back || ['CREAMER'] }, opts)); sc.add(g);
  const cv = r.domElement; cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab'; el.appendChild(cv);
  const fit = () => { const w = el.clientWidth, h = el.clientHeight; r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(el);
  let rot = 0, vel = 0, dn = null, raf = 0, splash = 0, swirl = 0, land = opts.land === false ? 1 : 0;
  const t0 = performance.now(), kind = opts.locked ? 'locked' : g.userData.mat;
  const down = e => { dn = { x: e.clientX, y: e.clientY, m: 0 }; vel = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) {} };
  const move = e => { if (!dn) return; const dx = e.clientX - dn.x; dn.x = e.clientX; dn.m += Math.abs(dx); rot += dx * .012; vel = dx * .012; };
  const up = () => { if (!dn) return; const tap = dn.m < 6; dn = null; if (tap) { vel = 0; splash = 1; ding(kind); if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} } };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  let landed = land >= 1;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!dn) {
      if (Math.abs(vel) > .002) { rot += vel; vel *= .95; }
      else { vel = 0; const t = Math.round(rot / Math.PI) * Math.PI; rot += (t - rot) * .09; if (Math.abs(t - rot) < .0005) rot = t; }
    }
    const tt = (performance.now() - t0) / 1000;
    swirl += (Math.max(-1, Math.min(1, vel * 6)) - swirl) * .12; splash *= .965;
    // weight: it drops in and settles
    if (land < 1) { land = Math.min(1, land + 1 / 50); }
    const e = land, drop = land < 1 ? (1 - e) * (1 - e) * .9 - Math.sin(e * Math.PI * 2.2) * .06 * (1 - e) : 0;
    if (!landed && land >= .62) { landed = true; splash = Math.max(splash, .8); ding(kind); }
    g.rotation.y = rot; g.position.y = drop + Math.sin(tt * 1.1) * .02;
    g.updateMatrixWorld(true);
    g.userData.tick({ p: (tt / 4) % 1, splash, swirl });
    r.render(sc, cam);
  };
  loop();
  return { dispose() { cancelAnimationFrame(raf); ro.disconnect(); g.userData.dispose(); r.dispose(); cv.remove(); }, splash() { splash = 1; } };
}

/* ---------- the awards grid: animated tiles share one renderer, only while on screen ---------- */
const LIVE = []; let LRAF = 0, LLAST = 0, LIO = null;
function liveLoop(now) {
  LRAF = requestAnimationFrame(liveLoop);
  if (document.hidden || now - LLAST < 66) return; LLAST = now;
  for (let i = LIVE.length - 1; i >= 0; i--) if (!LIVE[i].el.isConnected) { LIVE[i].g.userData.dispose(); LIO && LIO.unobserve(LIVE[i].el); LIVE.splice(i, 1); }
  const vis = LIVE.filter(x => x.on); if (!LIVE.length) { cancelAnimationFrame(LRAF); LRAF = 0; return; }
  if (!vis.length) return;
  const { r } = shared(), S = 240; if (r.domElement.width !== S) { r.setPixelRatio(1); r.setSize(S, S, false); } r.setClearColor(0, 0);
  const p = (now / 4000) % 1;
  vis.forEach(x => { x.g.userData.tick({ p }); x.g.updateMatrixWorld(true); r.render(x.sc, x.cam); x.ctx.clearRect(0, 0, S, S); x.ctx.drawImage(r.domElement, 0, 0, S, S); if (!x.shown) { x.shown = true; x.cv.style.opacity = 1; } });
}
/** Animate an award tile in place (the cream wave). el is the tile's picture box. */
function live(el, design, opts = {}) {
  if (opts.locked || el.querySelector('canvas.aw3l')) return;
  const { env } = shared(), { sc, cam } = stage(env), g = build(design, opts);
  if (!g.userData.anim) { g.userData.dispose(); return; }
  sc.add(g);
  const cv = document.createElement('canvas'); cv.width = cv.height = 240; cv.className = 'aw3l'; cv.style.opacity = 0; el.appendChild(cv);
  const it = { el, g, sc, cam, cv, ctx: cv.getContext('2d'), on: false };
  LIVE.push(it);
  if (!LIO && 'IntersectionObserver' in window) LIO = new IntersectionObserver(es => es.forEach(e => { const x = LIVE.find(q => q.el === e.target); if (x) x.on = e.isIntersecting; }));
  if (LIO) LIO.observe(el); else it.on = true;
  if (!LRAF) LRAF = requestAnimationFrame(liveLoop);
}

window.AW3D = { thumb, viewer, build, parse, ding, live };
window.dispatchEvent(new Event('aw3d'));
