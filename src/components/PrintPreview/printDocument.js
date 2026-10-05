import { PRINT_CSS } from "./printStyles";

// Prints a piece of HTML through a hidden frame: no new tab, no popup
// blocker, and the app's own screen is never part of the printout.
export const printHtml = (title, bodyHtml) => {
  const frame = document.createElement("iframe");

  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";

  document.body.appendChild(frame);

  const doc = frame.contentWindow.document;

  doc.open();
  doc.write(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>${PRINT_CSS}</style></head><body>${bodyHtml}</body></html>`,
  );
  doc.close();

  const cleanUp = () => frame.remove();

  frame.contentWindow.onafterprint = cleanUp;

  // Give the frame a moment to lay out before the print dialog opens
  setTimeout(() => {
    frame.contentWindow.focus();
    frame.contentWindow.print();

    // Safety net for browsers that never fire afterprint
    setTimeout(cleanUp, 60000);
  }, 150);
};
