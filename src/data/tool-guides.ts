/** A fixed set of editorial guides, not a second tool catalog. Names and URLs come from the registry. */
export interface ToolGuide {
  purpose: string;
  example: { title: string; text: string };
  tips: string[];
  notes: string;
}

export const TOOL_GUIDES: Record<string, ToolGuide> = {
  "background-remover": {
    purpose:
      "Use this for a product, logo or illustration photographed against a plain background. It matches background colors rather than identifying a subject, so a white tabletop is a better starting point than a crowded room. If the object and background have similar colors, some parts of the object may disappear too.",
    example: {
      title: "Prepare a product cutout",
      text: "Start with a photo of a dark mug against a light wall. Inspect the automatic result around the handle and rim. If wall color remains, raise tolerance slightly; if the mug starts disappearing, lower it. Adjust edge softness to reduce a harsh outline, then download PNG and check it against both light and dark backgrounds.",
    },
    tips: [
      "Start at the default tolerance of 35 and make small adjustments rather than immediately pushing it to the maximum.",
      "A soft halo can come from the original background showing through edge pixels. Check fine details before accepting a smoother edge.",
    ],
    notes:
      "JPG, PNG and WebP inputs are supported. The export is a transparent PNG; converting it to JPG later removes transparency. Keep the original photo so you can try different settings without repeatedly editing an exported copy.",
  },
  "image-compressor": {
    purpose:
      "Use compression when an email attachment, application form or website needs a smaller image file. File size in KB is different from dimensions in pixels: a large photo can need both smaller dimensions and lower encoding quality. The best settings depend on the content, not just the original file size.",
    example: {
      title: "Fit a photo under an upload limit",
      text: "For a form with a 200 KB limit, choose JPG or WebP, switch Compression mode to Target size and enter 200. Inspect the result for softened text or blocky edges. If the target cannot be reached, reduce dimensions and try again. Check the displayed output size before submitting the downloaded file.",
    },
    tips: [
      "For photographs, compare quality around 80% with a lower setting before deciding. Tiny text and diagrams often need a different format or more pixels.",
      "PNG has no quality or target-size setting. Reduce its dimensions or choose another format if transparency requirements permit.",
    ],
    notes:
      "PNG and WebP can retain transparency; JPG fills it with white. Re-encoding does not guarantee savings, and the tool keeps the original when an unchanged-format, unchanged-size result would be larger. Work from your original rather than recompressing a previously compressed download.",
  },
  "image-resizer": {
    purpose:
      "Use resizing when a website asks for a specific width or when a photo is unnecessarily large for its destination. Resizing keeps the whole picture; it does not crop away unwanted edges. Keep proportions locked unless you deliberately want to stretch the image.",
    example: {
      title: "Make a proportional website image",
      text: "For a working image measuring 2400 × 1600 pixels, set the width to 1200 with the aspect ratio locked. The proportional height is 800. Check the preview and download in a format the destination accepts. If the destination instead demands a square, cropping is a separate step; unlocking the ratio would distort the picture.",
    },
    tips: [
      "Percentage mode refers to the working image, which may already have been reduced when a large photo was opened.",
      "Enlarging makes more pixels, not more captured detail. Start with the largest good-quality original you have.",
    ],
    notes:
      "JPG, PNG and WebP are supported. PNG and WebP preserve transparent areas; JPG fills them white. An exact pixel size does not guarantee a particular KB size. Check both requirements if you are preparing an image for a form with a file-size limit.",
  },
  "image-converter": {
    purpose:
      "Use format conversion when an image will not open in the destination app or when you need a format suited to a different task. JPG is useful for photographs, PNG for lossless graphics and transparency, and WebP for compact images where supported. Changing the extension alone does not convert a file.",
    example: {
      title: "Keep a logo transparent",
      text: "Open a transparent PNG logo and choose WebP with Keep transparency on. Check the transparent areas in the preview and confirm that the destination accepts WebP before downloading. If you choose JPG instead, the transparent pixels become white. For a different JPG background color, use [[png-to-jpg]].",
    },
    tips: [
      "Compare the displayed file size: changing formats can make an image larger rather than smaller.",
      "Choose quality for JPG or WebP based on visible edges and small lettering. PNG encoding does not use a lossy quality setting.",
    ],
    notes:
      "This converter opens JPG, PNG and WebP, not HEIC. Large photos can be reduced to a working image before conversion, so inspect the displayed dimensions. Conversion does not restore lost detail, create vector paths or turn a still picture into an animation.",
  },
  "png-to-jpg": {
    purpose:
      "Use this when a photo saved as PNG needs to become a JPG for an attachment or a site that accepts JPEG only. JPG trades some detail for smaller files and cannot store transparency. Flat-color logos and fine lettering may show compression artifacts more readily than photographs.",
    example: {
      title: "Put a transparent image on a solid background",
      text: "Open a PNG product cutout, choose white or another suitable background color, and inspect the edges where transparency has been filled. Adjust JPG quality while watching small details. Download the result and check it in the app where it will be used, rather than relying only on the on-page preview.",
    },
    tips: [
      "Choose the background before the final download; a transparent area cannot remain transparent in JPG.",
      "If lettering develops fuzzy outlines, increase quality or keep PNG when the destination allows it.",
    ],
    notes:
      "The output is fixed to JPG. It is not guaranteed to be smaller than the PNG: image content and quality both matter. Photos above the working-size limit are reduced on opening. Keep the original PNG in case you later need its transparent background or lossless edges.",
  },
  "jpg-to-png": {
    purpose:
      "Use this when an editor or submission system specifically requires PNG, or when you want a lossless encoding for the next stage of editing. PNG preserves the pixels in the working image, but it cannot undo compression damage already present in the source JPEG.",
    example: {
      title: "Prepare reference photos for an editor",
      text: "Add your JPG or JPEG references and let the PNG previews appear. Check each result and download it individually. If a reference is larger than the working-image limit, compare the shown dimensions with what your editor needs. Save the original JPEG separately for any future work that needs its full resolution.",
    },
    tips: [
      "A larger PNG file does not mean the photo has gained detail. JPEG noise and artifacts can remain visible.",
      "Converting a white background to PNG does not remove it. Use [[background-remover]] for suitable plain-background images.",
    ],
    notes:
      "The free workflow supports several images with individual downloads; Lifetime adds batch ZIP export. PNG files can be much larger than their JPG sources. If your aim is a smaller email attachment rather than format compatibility, [[image-compressor]] is usually a better next step.",
  },
  "color-palette-generator": {
    purpose:
      "Use a palette to give a poster, presentation or small website a consistent set of colors. A harmony scheme is a starting point for visual relationships, not a guarantee that every color combination is readable. Decide which swatch is your background, text and accent before using all of them together.",
    example: {
      title: "Build a palette around an existing brand color",
      text: "Enter your brand HEX value, try analogous harmony for closely related colors, and lock a swatch you want to keep. Generate again to explore the remaining swatches. Copy a color value for your design app or download CSS, SVG or JSON for the destination that needs it.",
    },
    tips: [
      "Image extraction favors dominant colors; a tiny accent in a photo may not become one of the extracted swatches.",
      "Test text against the intended background with [[contrast-checker]] instead of assuming harmonious colors meet accessibility needs.",
    ],
    notes:
      "Locked colors stay unchanged during generation and image extraction. Transparent pixels are ignored when extracting a palette, and an image with few distinct colors may leave some previous swatches in place. Check the full set after extraction rather than treating every swatch as a color found in the image.",
  },
  "qr-code-generator": {
    purpose:
      "Use a static QR code for a website, contact action or guest Wi-Fi details. Its contents are written into the code rather than managed through a redirect service. A website link can stop working if that website changes, even though the QR image itself does not expire.",
    example: {
      title: "Create a code for a printed flyer",
      text: "Choose Website link and enter the full destination address. Keep a dark code on a light background, download SVG for scalable artwork or a suitably sized PNG, and scan the downloaded version. Print a test at the intended physical size and scan it again before producing the full batch of flyers.",
    },
    tips: [
      "Leave clear space around the code and avoid squeezing it into a tiny corner of a busy design.",
      "A center logo covers modules. Test with and without it if scanning is unreliable; visual appeal is not proof of scan reliability.",
    ],
    notes:
      "A printed static code cannot be edited to contain a new address. Wi-Fi codes reveal their encoded credentials to anyone who can read them, so use a guest network and share only with the intended audience. The tool does not provide scan counts or a dynamic-code management service.",
  },
  "pattern-generator": {
    purpose:
      "Use a repeating tile for a digital background, wrapping-paper concept or decorative artwork. Grid gives a regular alignment; brick and half-drop offset the repeat. The exported file is one tile, not a ready-sized sheet for every print job, so the application using it must repeat it.",
    example: {
      title: "Create a simple repeating star background",
      text: "Choose Stars, compare Grid with Brick, and adjust motif scale and spacing until the repeat feels balanced. Use rotation to change the direction of the motif, then inspect several repeats in the preview. Download a PNG or SVG tile and repeat it in your destination app to check the final density.",
    },
    tips: [
      "Transparent background removes the tile background, not a white background already baked into your uploaded artwork.",
      "For your own artwork, a clean transparent PNG avoids a visible rectangle around each repeated motif.",
    ],
    notes:
      "Uploaded artwork is fitted within a working-size limit. An SVG tile containing a photograph still contains raster artwork; it does not vectorize the photo. For printing, check the repeated design at the actual intended size and confirm the printer's resolution and color requirements separately.",
  },
  "sticker-sheet-maker": {
    purpose:
      "Use this to arrange artwork on a printable sheet for hand cutting or a simple sticker layout. Rows, columns, margins and spacing control the available area for each image. A crowded grid makes each sticker smaller, so the number of copies and the desired physical size need to be considered together.",
    example: {
      title: "Print a small set of repeated labels",
      text: "Add two images with three copies each, choose A4 or US Letter to match your paper, and use a grid with at least six cells. Adjust margins and spacing, inspect the sheet, and download PDF. Print a plain-paper test at Actual size / 100% before using adhesive paper.",
    },
    tips: [
      "Leave margins that your printer can handle; many home printers cannot print right to the paper edge.",
      "If the sheet is full, reduce the copy count or increase grid capacity, then check that the resulting stickers are still large enough.",
    ],
    notes:
      "Optional cutting guides are rectangular or circular dashed guides, not contour paths or cutting-machine registration marks. PNG print size depends on your printing software; PDF carries the selected paper dimensions. Final sharpness depends on the source artwork, the sheet export resolution and the printer.",
  },
  "sign-pdf": {
    purpose:
      "Use this to place a visible signature on an everyday PDF without printing and scanning. It adds signature artwork to the page; it does not verify your identity or issue a certificate-based digital signature. Ask the recipient what signature method they accept before using it for an official agreement.",
    example: {
      title: "Sign a permission form",
      text: "Open the form, go to the page containing the signature line, and draw or type your signature. Place it on the line and resize it so it does not cover nearby wording. Download the PDF, reopen it in a separate viewer, and check the correct page and position before sending it.",
    },
    tips: [
      "Review the entire document before signing, and keep an unsigned original alongside the finished copy.",
      "A signature image with a clean transparent background avoids a visible rectangle when placed over a colored page.",
    ],
    notes:
      "Changing a document that already has a certificate-based digital signature can invalidate that signature. This tool does not add an identity verification record, audit trail or legal acceptance guarantee. Your PDF and signature are processed locally; you still need to save the download before closing the page.",
  },
  "pdf-merger": {
    purpose:
      "Use merging to put a cover letter, report and supporting documents into one attachment. The tool combines whole PDFs in the order you choose; it does not rewrite their text or make pages share a uniform size. Mixed portrait, landscape and paper sizes can remain in the result.",
    example: {
      title: "Assemble an application packet",
      text: "Add the cover letter first, then the main application and supporting evidence. Use Earlier and Later to correct the order. Compare the combined page count with the sum of your source documents, download the merged PDF, and reopen it to check the first and last page of each section.",
    },
    tips: [
      "Remove an accidental duplicate before downloading, especially if two files have very similar names.",
      "If you only need selected pages from a source, prepare those with [[pdf-splitter]] before merging the packet.",
    ],
    notes:
      "Pages are copied without lowering their image quality. Digital signatures can become invalid, while bookmarks and interactive form fields may not carry over. Keep the source files and test important filled forms in the output. Free and Lifetime limits are shown in the workspace; no account is needed for free merging.",
  },
  "pdf-compressor": {
    purpose:
      "Use this to try lossless optimization of a PDF's document structure. It is different from reducing scan resolution or recompressing photographs: it keeps page content and image quality rather than trading sharpness for smaller size. Some files already use an efficient structure and will not shrink.",
    example: {
      title: "Try reducing a report attachment",
      text: "Open an unlocked report PDF and compare the original and optimized sizes. If savings are shown, download the smaller version and check its pages and selectable text in a PDF viewer. If there are no savings, the download remains the original; repeated runs will not force a smaller file.",
    },
    tips: [
      "A photo-heavy scan is unlikely to shrink much with structure-only optimization. If it must be smaller, consider making a lower-resolution scan in the source app.",
      "Read the destination's attachment limit first so you can judge whether the displayed savings actually solve your problem.",
    ],
    notes:
      "Password-protected PDFs are not supported. Optimizing a digitally signed PDF can invalidate its signature, so use an unsigned copy when possible. The tool does not offer a lossy quality slider or promise a percentage reduction. Review important forms after downloading and retain the original document.",
  },
  "mortgage-calculator": {
    purpose:
      "Use this to compare fixed-rate loan scenarios before speaking with a lender. It estimates repayment from principal, annual interest and term, then shows how extra monthly payments affect the balance. An estimate is not a lender quote and does not account for every fee or contractual condition.",
    example: {
      title: "Compare a payment with and without overpayments",
      text: "Enter a loan amount of 200,000, an annual rate of 6% and a 30-year term. Principal and interest are about 1,199.10 per month before tax and insurance. Then add an extra monthly payment and compare total interest and payoff time. Keep the rate and term unchanged so you are comparing only the overpayment effect.",
    },
    tips: [
      "For a mortgage, add yearly property tax and insurance if you want them spread across the estimated monthly amount.",
      "Compare shorter and longer terms as separate scenarios: a lower monthly payment can still mean more total interest.",
    ],
    notes:
      "The model uses monthly repayments and the annual interest rate divided by twelve. Mortgage insurance, lender fees, rate changes and early-repayment penalties are not included. Confirm the lender's rules for extra payments before relying on estimated savings. These figures support planning, not personal financial advice.",
  },
  "invoice-generator": {
    purpose:
      "Use this to create a PDF invoice for a service or sale, with item quantities, unit prices, discount and tax. It prepares a document, not a payment request linked to a processor, bookkeeping account or tax filing. You are responsible for checking the amounts and the invoice details required where you operate.",
    example: {
      title: "Bill for a two-hour service",
      text: "Enter two hours at 50 each, giving a subtotal of 100. With a 10% discount, the discounted amount is 90; applying 5% tax then adds 4.50, for a total of 94.50. Add a unique invoice number, customer details and payment instructions in Notes, then check the PDF before sending it.",
    },
    tips: [
      "Use a consistent invoice-number sequence in your own records; the tool does not maintain an invoice ledger for you.",
      "Check dates, currency and the customer address, not only the total. A currency label does not perform an exchange-rate conversion.",
    ],
    notes:
      "Tax is calculated after the percentage discount. This may not match every jurisdiction's requirements; confirm your local treatment. Save the PDF and a separate record of the inputs because the tool does not store invoices. Review any font-character warning and the downloaded document for unsupported characters.",
  },
  "bmi-calculator": {
    purpose:
      "Use BMI as a rough adult screening measure based on height and weight, not a diagnosis or a personalized target. The calculation does not distinguish muscle from fat or describe overall health. A result should be interpreted alongside other information rather than treated as a complete assessment.",
    example: {
      title: "Check a metric calculation",
      text: "Select metric units and enter 175 cm and 70 kg. BMI is weight divided by height in metres squared: 70 ÷ (1.75 × 1.75), approximately 22.9. This falls within the tool's standard adult healthy-weight range. Check the units before comparing with a previous result.",
    },
    tips: [
      "Enter centimetres, not metres, in the metric height field; confusing 1.75 with 175 changes the input completely.",
      "Use consistent measurement conditions when comparing results, and do not interpret tiny day-to-day weight changes as a change in health.",
    ],
    notes:
      "Standard adult ranges are not suitable for assessing children or teenagers. Pregnancy, high muscle mass and older age can also limit interpretation. The displayed weight range is based on BMI thresholds, not a recommended personal goal. Speak with a qualified healthcare professional about health concerns or weight changes.",
  },
  "password-generator": {
    purpose:
      "Use this when creating a new account or replacing a reused password. The generator uses your device's cryptographic randomness, but account security also depends on uniqueness, safe storage and protection from phishing. A strong password reused across sites still exposes several accounts if one site is breached.",
    example: {
      title: "Make a password for a new account",
      text: "Check the site's allowed length and character rules, then choose a long password, such as 20 characters where accepted. Enable the allowed character types, generate a new result and save it in your password manager. Use a different generated password for every account and turn on multi-factor authentication when available.",
    },
    tips: [
      "Exclude similar characters if you must type the password manually; do not shorten it just to make it easier to remember.",
      "Generate several passwords only when needed, and avoid leaving them visible in screenshots, shared screens or messages.",
    ],
    notes:
      "The tool does not save or send generated passwords and is not a password vault. Copying can expose a password through your device's clipboard or clipboard history. Store it safely before closing the page, and avoid making passwords on a device you do not trust. Never use an example password published in a guide.",
  },
};
