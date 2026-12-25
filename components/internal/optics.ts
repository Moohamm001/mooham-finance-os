// Refract only the backdrop. Text and icons stay on the unfiltered DOM layer.
export function drawRims(canvas: HTMLCanvasElement, scene: "daylight" | "paper" | "slate" = "daylight") {
  const stage = canvas.parentElement!
  const box = stage.getBoundingClientRect()
  if (!box.width || !box.height) return
  const scale = Math.min(window.devicePixelRatio || 1, 2, 1500 / box.width)
  const w = canvas.width = Math.round(box.width * scale)
  const h = canvas.height = Math.round(box.height * scale)
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return
  const palette = {
    daylight: ["#f0efea", "#e2e4e2", "#c1ccd2", "#b4c1ca"],
    paper: ["#eee5d6", "#e7ded1", "#c7bab0", "#baa99b"],
    slate: ["#9eafb9", "#879ba7", "#5b707d", "#445763"]
  }[scene]
  const wash = ctx.createLinearGradient(w * .22, 0, w * .65, h)
  palette.forEach((color, i) => wash.addColorStop([0, .42, .64, 1][i], color))
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, w, h)
  const haze = ctx.createRadialGradient(.1*w, h, .03*w, .1*w, h, .65*w)
  haze.addColorStop(0, "#fffaf1b0")
  haze.addColorStop(1, "#fffaf100")
  ctx.fillStyle = haze
  ctx.fillRect(0, 0, w, h)
  if (scene === "paper") {
    ctx.strokeStyle = "#75645626"
    ctx.lineWidth = scale
    for (let x = -h; x < w; x += 25 * scale) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + h*.35, h)
      ctx.stroke()
    }
  }
  const data = ctx.getImageData(0, 0, w, h)
  const original = data.data.slice()
  for (const node of stage.querySelectorAll("[data-rim]")) {
    const r = node.getBoundingClientRect()
    const a = r.width*scale/2, b = r.height*scale/2
    const cx = (r.x-box.x)*scale+a, cy = (r.y-box.y)*scale+b
    const radius = Math.min(a, b, parseFloat(getComputedStyle(node).borderTopLeftRadius)*scale)
    const band = Math.min(4*scale, radius*.25)
    if (!band) continue
    for (let y = Math.max(0, Math.floor(cy-b)); y < Math.min(h,cy+b); y++) {
      for (let x = Math.max(0, Math.floor(cx-a)); x < Math.min(w,cx+a); x++) {
        const u = x+.5-cx, v = y+.5-cy
        const dx = Math.sign(u)*Math.max(0,Math.abs(u)-a+radius)
        const dy = Math.sign(v)*Math.max(0,Math.abs(v)-b+radius)
        const length = Math.hypot(dx, dy), depth = radius-length
        if (depth < 0 || depth >= band || !length) continue
        const edge = 1-depth/band, offset = band*3*edge*edge
        const nx = dx/length, ny = dy/length
        const sx = Math.min(w-1,Math.max(0,Math.round(x-nx*offset)))
        const sy = Math.min(h-1,Math.max(0,Math.round(y-ny*offset)))
        const light = Math.max(0,-nx*.55-ny*.835)*.5*edge**3
        for (let c = 0; c < 3; c++) {
          const value = original[(sy*w+sx)*4+c]
          data.data[(y*w+x)*4+c] = value+(255-value)*light
        }
      }
    }
  }
  ctx.putImageData(data,0,0)
}
