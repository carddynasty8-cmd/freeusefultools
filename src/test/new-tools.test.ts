import {describe,it,expect,vi} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {collageLayout,DEFAULT_COLLAGE,fittedPhoto} from '@/components/tools/photo-collage-maker/engine';
import {movePhoto} from '@/components/tools/workspace/PhotoCollection';
import {DEFAULT_PDF,pdfPageLayout} from '@/components/tools/image-to-pdf/engine';
import {compressPdf,keepSmallerPdf,validatePdfBytes} from '@/components/tools/pdf-compressor/engine';
import {selectedPages,renderScale} from '@/components/tools/pdf-to-jpg/engine';
import {icoBytes} from '@/components/tools/favicon-generator/engine';
import {barcodeValue,checkDigit} from '@/components/tools/barcode-generator/engine';
import {calculatePercentage} from '@/components/tools/percentage-calculator/engine';
import {convertUnit} from '@/components/tools/unit-converter/engine';
import {countText,limitRemaining} from '@/components/tools/word-counter/engine';
import {DEFAULT_PASSWORD,generatePasswords,secureIndex} from '@/components/tools/password-generator/engine';
import {aspectRatio,ratioDimensions} from '@/components/tools/aspect-ratio-calculator/engine';
import {blurPixels,focusBox,DEFAULT_BLUR} from '@/components/tools/background-blur/engine';

describe('photo collage and shared photo order',()=>{
 it('places every photo in order and leaves empty last cells',()=>{const boxes=collageLayout(DEFAULT_COLLAGE,3);expect(boxes).toHaveLength(3);expect(boxes[0]).toEqual({x:12,y:12,width:582,height:582});expect(boxes[1]!.x).toBe(606);expect(boxes[2]!.y).toBe(606);});
 it('never drops images and rejects invalid canvas settings',()=>{for(const count of [0,13])expect(()=>collageLayout(DEFAULT_COLLAGE,count)).toThrow();expect(()=>collageLayout({...DEFAULT_COLLAGE,width:2048,height:2048},1)).toThrow();expect(()=>collageLayout({...DEFAULT_COLLAGE,width:256,height:256,gap:100,margin:100,columns:4},12)).toThrow();});
 it('keeps proportions with crop or full-photo fitting',()=>{const box={x:0,y:0,width:100,height:100};expect(fittedPhoto(200,100,box,'cover')).toEqual({x:-50,y:0,width:200,height:100});expect(fittedPhoto(200,100,box,'contain')).toEqual({x:0,y:25,width:100,height:50});expect(fittedPhoto(200,100,box,'cover',0,50).x).toBe(0);expect(fittedPhoto(200,100,box,'cover',100,50).x).toBe(-100);});
 it('reorders photos without losing them and respects boundaries',()=>{expect(movePhoto(['a','b','c'],0,1)).toEqual(['b','a','c']);expect(movePhoto(['a','b','c'],2,-1)).toEqual(['a','c','b']);expect(movePhoto(['a','b'],0,-1)).toEqual(['a','b']);});
});
describe('image to PDF page geometry',()=>{
 it('uses A4 in points, margins and uncropped proportions',()=>{const page=pdfPageLayout(200,100,DEFAULT_PDF);expect(page.width).toBeCloseTo(595.27559);expect(page.height).toBeCloseTo(841.88976);expect(page.box.x).toBeCloseTo(28.34646);expect(page.fitted.width/page.fitted.height).toBe(2);});
 it('supports Letter landscape and image-sized pages at 96 DPI',()=>{const letter=pdfPageLayout(100,200,{...DEFAULT_PDF,paper:'letter',orientation:'landscape'});expect([letter.width,letter.height]).toEqual([792,612]);const image=pdfPageLayout(800,400,{...DEFAULT_PDF,paper:'image',margin:0});expect([image.width,image.height]).toEqual([600,300]);});
 it('rejects margins that remove the page image area',()=>{expect(()=>pdfPageLayout(10,10,{...DEFAULT_PDF,paper:'image',margin:30})).toThrow();});
});
describe('lossless PDF compressor',()=>{
 it('keeps the original if the optimized document is larger',()=>{const original=new Blob(['abc']);expect(keepSmallerPdf(original,new Blob(['abcd']))).toBe(original);expect(keepSmallerPdf(original,new Blob(['ab'])).size).toBe(2);});
 it('preserves pages, text resources, dimensions and title',async()=>{const pdf=await PDFDocument.create();pdf.setTitle('Keep this title');pdf.addPage([612,792]).drawText('Selectable text');pdf.addPage([300,400]);const bytes=await pdf.save({useObjectStreams:false});const result=await compressPdf(bytes);expect(result.blob.size).toBeLessThanOrEqual(bytes.length);expect(result.pages).toBe(2);const reopened=await PDFDocument.load(await new Promise<ArrayBuffer>((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as ArrayBuffer); reader.readAsArrayBuffer(result.blob); }));expect(reopened.getTitle()).toBe('Keep this title');expect(reopened.getPages().map((p)=>p.getSize())).toEqual([{width:612,height:792},{width:300,height:400}]);expect(reopened.getPages()[0]!.node.Resources()).toBeDefined();});
 it('rejects non-PDF files',()=>{expect(()=>validatePdfBytes(new TextEncoder().encode('not a PDF'))).toThrow();});
});
describe('PDF to JPEG selection and limits',()=>{
 it('sorts and deduplicates selected page ranges',()=>{expect(selectedPages('5, 1, 3-5',6)).toEqual([1,3,4,5]);expect(selectedPages('',3)).toEqual([1,2,3]);});
 it('rejects out-of-range pages and excessive exports',()=>{for(const range of ['0','4','2-1','hello'])expect(()=>selectedPages(range,3)).toThrow();expect(()=>selectedPages('',21)).toThrow();});
 it('caps page rendering to 2 megapixels and 2048 per edge',()=>{const scale=renderScale(3000,2000,144);expect(3000*2000*scale**2).toBeCloseTo(2e6);expect(3000*scale).toBeLessThanOrEqual(2048);expect(renderScale(612,792,72)).toBe(1);});
});
describe('favicon ICO container',()=>{
 it('stores multiple PNG sizes with correct offsets',()=>{const ico=icoBytes([{size:16,bytes:new Uint8Array([1,2])},{size:32,bytes:new Uint8Array([3,4,5])}]),v=new DataView(ico.buffer);expect(v.getUint16(2,true)).toBe(1);expect(v.getUint16(4,true)).toBe(2);expect(v.getUint32(18,true)).toBe(38);expect(v.getUint32(34,true)).toBe(40);expect(Array.from(ico.slice(38))).toEqual([1,2,3,4,5]);});
 it('rejects nonstandard ICO sizes',()=>{expect(()=>icoBytes([{size:512,bytes:new Uint8Array([1])}])).toThrow();});
});
describe('barcode values',()=>{
 it('adds correct EAN and UPC check digits',()=>{expect(barcodeValue('400638133393','EAN13')).toBe('4006381333931');expect(barcodeValue('9638507','EAN8')).toBe('96385074');expect(barcodeValue('03600029145','UPC')).toBe('036000291452');expect(checkDigit('400638133393')).toBe('1');});
 it('validates supplied digits and printable Code 128 text',()=>{expect(barcodeValue('Item-123','CODE128')).toBe('Item-123');expect(()=>barcodeValue('4006381333930','EAN13')).toThrow('Invalid check digit');expect(()=>barcodeValue('你好','CODE128')).toThrow();});
});
describe('percentage calculator',()=>{
 it('calculates percentage of a number',()=>expect(calculatePercentage('of',25,200)).toBe(50));
 it('calculates a part as percent of total',()=>expect(calculatePercentage('portion',50,200)).toBe(25));
 it('calculates percentage change using absolute original',()=>{expect(calculatePercentage('change',100,150)).toBe(50);expect(calculatePercentage('change',-100,-50)).toBe(50);});
 it('calculates increases and decreases',()=>{expect(calculatePercentage('increase',200,10)).toBeCloseTo(220);expect(calculatePercentage('decrease',200,25)).toBe(150);});
 it('rejects division by zero and nonfinite results',()=>{expect(()=>calculatePercentage('portion',1,0)).toThrow();expect(()=>calculatePercentage('change',0,1)).toThrow();expect(()=>calculatePercentage('increase',1e308,1e308)).toThrow();});
});
describe('unit converter',()=>{
 it('converts international length units',()=>{expect(convertUnit(1,'length','in','cm')).toBe(2.54);expect(convertUnit(1,'length','mi','m')).toBe(1609.344);});
 it('converts international mass units',()=>expect(convertUnit(1,'weight','lb','kg')).toBe(.45359237));
 it('converts Celsius, Fahrenheit and Kelvin',()=>{expect(convertUnit(0,'temperature','c','f')).toBe(32);expect(convertUnit(32,'temperature','f','c')).toBe(0);expect(convertUnit(0,'temperature','c','k')).toBe(273.15);});
 it('converts area, US volume and speed',()=>{expect(convertUnit(1,'area','ha','m2')).toBe(10000);expect(convertUnit(1,'volume','gal','l')).toBe(3.785411784);expect(convertUnit(36,'speed','kmh','ms')).toBe(10);});
 it('rejects cross-category units and infinite values',()=>{expect(()=>convertUnit(1,'length','kg','m')).toThrow();expect(()=>convertUnit(Infinity,'length','m','ft')).toThrow();});
});
describe('word counter',()=>{
 it('counts words, punctuation-based sentences and paragraphs',()=>{const c=countText('Hello world! This is a test.\n\nSecond paragraph.');expect(c.words).toBe(8);expect(c.sentences).toBe(3);expect(c.paragraphs).toBe(2);});
 it('counts emoji and combining marks as visible characters',()=>{const c=countText('A 👨‍👩‍👧‍👦 e\u0301');expect(c.characters).toBe(5);expect(c.charactersNoSpaces).toBe(3);expect(c.words).toBe(2);});
 it('handles empty text and optional limits',()=>{expect(countText('').words).toBe(0);expect(countText('').readingSeconds).toBe(0);expect(limitRemaining(12,10)).toBe(-2);expect(limitRemaining(12,0)).toBeUndefined();});
});
describe('secure passwords',()=>{
 it('includes each selected character type with requested length',()=>{for(const p of generatePasswords({...DEFAULT_PASSWORD,count:10})){expect(p).toHaveLength(16);expect(p).toMatch(/[A-Z]/);expect(p).toMatch(/[a-z]/);expect(p).toMatch(/[0-9]/);expect(p).toMatch(/[^a-zA-Z0-9]/);}});
 it('excludes similar characters and unselected types',()=>{const p=generatePasswords({...DEFAULT_PASSWORD,uppercase:false,lowercase:false,symbols:false,excludeSimilar:true})[0]!;expect(p).toMatch(/^[2-9]{16}$/);});
 it('rejects invalid length or no selected types',()=>{expect(()=>generatePasswords({...DEFAULT_PASSWORD,length:7})).toThrow();expect(()=>generatePasswords({...DEFAULT_PASSWORD,uppercase:false,lowercase:false,digits:false,symbols:false})).toThrow();});
 it('rejects biased random values instead of applying modulo',()=>{let call=0;const spy=vi.spyOn(crypto,'getRandomValues').mockImplementation((array)=>{(array as Uint32Array)[0]=call++===0?0xffffffff:5;return array;});try{expect(secureIndex(10)).toBe(5);expect(call).toBe(2);}finally{spy.mockRestore();}});
});
describe('aspect ratio calculator',()=>{
 it('simplifies dimensions and keeps proportions',()=>{expect(aspectRatio(1920,1080)).toBe('16:9');expect(ratioDimensions(1920,1080,1280,'width')).toEqual({width:1280,height:720});expect(ratioDimensions(1920,1080,720,'height')).toEqual({width:1280,height:720});});
 it('rejects zero or fractional originals',()=>{expect(()=>aspectRatio(0,100)).toThrow();expect(()=>aspectRatio(1.5,2)).toThrow();});
});
describe('background blur',()=>{
 it('blurs pixels with clamped edges and preserves alpha',()=>{const input=new Uint8ClampedArray([0,0,0,255,0,0,0,255,255,255,255,255]);const result=blurPixels(input,3,1,1);expect(Array.from(result)).toEqual([0,0,0,255,85,85,85,255,170,170,170,255]);expect(blurPixels(input,3,1,0)).toEqual(input);});
 it('positions the focus shape using image percentages',()=>{expect(focusBox(200,100,DEFAULT_BLUR)).toEqual({x:100,y:50,width:100,height:65});expect(()=>focusBox(200,100,{...DEFAULT_BLUR,radius:41})).toThrow();});
});
