import { describe, expect, it } from "vitest";
import { borderLayout, cornerRadii, replacePixels } from "@/components/tools/image-finishing/engine";
import { calculateDpi, inches } from "@/components/tools/dpi-calculator/engine";
import { prepareSvg, svgOutputSize } from "@/components/tools/svg-to-png/engine";
import { DEFAULT_STOPS, gradientCss, gradientGeometry, gradientSize, sortedStops } from "@/components/tools/gradient-generator/engine";
import { formatColor, fromHsl, hsl } from "@/components/tools/color-palette-generator/engine";

describe("Rounded Corners",()=>{
 it("limits each radius to half the shorter side",()=>expect(cornerRadii([0,20,80,200],120,80)).toEqual([0,20,40,40]));
 it("keeps individual corner values independent",()=>expect(cornerRadii([5,10,15,20],100,100)).toEqual([5,10,15,20]));
 it("rejects nonfinite radii",()=>expect(()=>cornerRadii([NaN,0,0,0],100,100)).toThrow());
});
describe("Image Border",()=>{
 it("expands an outer frame by border and padding on both sides",()=>expect(borderLayout(1200,800,20,10,true)).toEqual({width:1260,height:860,inset:30}));
 it("keeps dimensions for an inner frame",()=>expect(borderLayout(1200,800,20,10,false)).toEqual({width:1200,height:800,inset:30}));
 it("rejects frames with no room for the image",()=>expect(()=>borderLayout(100,100,50,0,false)).toThrow());
 it("rejects excessive output and negative widths",()=>{expect(()=>borderLayout(4000,1500,200,200,true)).toThrow();expect(()=>borderLayout(100,100,-1,0,true)).toThrow();});
});
describe("Color Replacement",()=>{
 const pixels=new Uint8ClampedArray([255,0,0,255,240,10,10,128,0,255,0,255,255,0,0,0]);
 it("changes only exact matches at zero tolerance and preserves alpha",()=>expect([...replacePixels(pixels,"#ff0000","#0000ff",0,false)]).toEqual([0,0,255,255,240,10,10,128,0,255,0,255,255,0,0,0]));
 it("includes similar colors with higher tolerance",()=>expect([...replacePixels(pixels,"#ff0000","#0000ff",10,false)].slice(4,8)).toEqual([0,0,255,128]));
 it("preserves relative channel shading",()=>expect([...replacePixels(pixels,"#ff0000","#808080",10,true)].slice(4,8)).toEqual([113,138,138,128]));
 it("does not mutate the original",()=>{replacePixels(pixels,"#ff0000","#0000ff",100,false);expect([...pixels].slice(0,4)).toEqual([255,0,0,255]);});
 it("rejects invalid tolerance",()=>expect(()=>replacePixels(pixels,"#ff0000","#0000ff",101,true)).toThrow());
});
describe("DPI Calculator",()=>{
 it("calculates inches from pixels and PPI",()=>expect(calculateDpi("size",3000,2400,300,"in")).toEqual({width:10,height:8,dpi:300}));
 it("calculates centimeter print dimensions",()=>expect(calculateDpi("size",3000,2400,300,"cm").width).toBeCloseTo(25.4));
 it("calculates required A4 pixels rounded up",()=>expect(calculateDpi("pixels",210,297,300,"mm")).toEqual({width:2481,height:3508,dpi:300}));
 it("calculates effective PPI on one axis",()=>expect(calculateDpi("dpi",3000,25.4,300,"cm").dpi).toBeCloseTo(300));
 it("converts millimeters to inches",()=>expect(inches(25.4,"mm")).toBeCloseTo(1));
 it("rejects zero or nonfinite input",()=>{expect(()=>calculateDpi("size",0,200,300,"in")).toThrow();expect(()=>calculateDpi("size",NaN,200,300,"in")).toThrow();});
});
describe("Color Picker",()=>{
 it("formats a sampled red pixel as HEX, RGB and HSL",()=>{expect(formatColor("#ff0000","hex")).toBe("#FF0000");expect(formatColor("#ff0000","rgb")).toBe("rgb(255, 0, 0)");expect(formatColor("#ff0000","hsl")).toBe("hsl(0, 100%, 50%)");});
 it("changes lightness without changing hue and saturation",()=>{const [h,s,l]=hsl("#808080");expect(fromHsl(h,s,l+15)).toBe("#A6A6A6");});
});
describe("SVG to PNG",()=>{
 const svg=(body:string,attrs='viewBox="0 0 200 100"')=>`<svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${body}</svg>`;
 it("derives dimensions from viewBox",()=>{const result=prepareSvg(svg('<rect width="200" height="100" fill="#ff0000"/>'));expect(result.width).toBe(200);expect(result.height).toBe(100);expect(result.text).toContain('width="200"');});
 it("converts physical SVG dimensions at 96 px per inch",()=>expect(prepareSvg(svg('', 'width="2in" height="1in"')).width).toBe(192));
 it("allows local gradients and references",()=>expect(prepareSvg(svg('<defs><linearGradient id="g"><stop offset="0" stop-color="red"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>')).text).toContain('url(#g)'));
 it("rejects scripts and embedded HTML",()=>{expect(()=>prepareSvg(svg('<script>alert(1)</script>'))).toThrow();expect(()=>prepareSvg(svg('<foreignObject><div>Hi</div></foreignObject>'))).toThrow();});
 it("rejects external use, images and CSS",()=>{expect(()=>prepareSvg(svg('<use href="https://example.com/a.svg#x"/>'))).toThrow();expect(()=>prepareSvg(svg('<image href="data:image/png;base64,AA"/>'))).toThrow();expect(()=>prepareSvg(svg('<rect style="fill:red"/>'))).toThrow();expect(()=>prepareSvg(svg('<rect fill="url(https://example.com/a.svg)"/>'))).toThrow();});
 it("rejects event handlers, entities and malformed XML",()=>{expect(()=>prepareSvg(svg('<rect onclick="alert(1)"/>'))).toThrow();expect(()=>prepareSvg('<!DOCTYPE svg><svg/>')).toThrow();expect(()=>prepareSvg('<svg')).toThrow();});
 it("caps output dimensions and pixel count",()=>{expect(svgOutputSize(2000,2000)).toEqual({width:2000,height:2000});expect(()=>svgOutputSize(2001,2000)).toThrow();expect(()=>svgOutputSize(9000,10)).toThrow();});
});
describe("Gradient Generator",()=>{
 it("sorts stop positions without changing their colors",()=>expect(sortedStops([{color:"#fff",position:100},{color:"#000",position:0}])).toEqual([{color:"#000000",position:0},{color:"#FFFFFF",position:100}]));
 it("generates CSS for all three types",()=>{expect(gradientCss("linear",90,DEFAULT_STOPS)).toBe("linear-gradient(90deg, #6366F1 0%, #EC4899 100%)");expect(gradientCss("radial",0,DEFAULT_STOPS)).toContain("radial-gradient(ellipse at center");expect(gradientCss("conic",45,DEFAULT_STOPS)).toContain("conic-gradient(from 45deg at center");});
 it("matches CSS 90 degrees from left to right",()=>{const g=gradientGeometry(100,80,90);expect(g.x0).toBeCloseTo(0);expect(g.x1).toBeCloseTo(100);expect(g.y0).toBeCloseTo(40);expect(g.y1).toBeCloseTo(40);});
 it("matches CSS zero degrees from bottom to top",()=>{const g=gradientGeometry(100,80,0);expect(g.y0).toBe(80);expect(g.y1).toBe(0);});
 it("requires 2–8 valid stops and legal positions",()=>{expect(()=>sortedStops([{color:"#fff",position:0}])).toThrow();expect(()=>sortedStops([{color:"bad",position:0},{color:"#fff",position:101}])).toThrow();});
 it("limits PNG output",()=>{expect(gradientSize(1200,800)).toEqual({width:1200,height:800});expect(()=>gradientSize(2048,2048)).toThrow();});
});
