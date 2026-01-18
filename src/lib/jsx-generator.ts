/**
 * Code generator: converts internal UI AST to Next.js JSX code strings
 * Server-side only, pure function, no React/JSX dependencies
 */

import type { AST, ASTNode, ContainerNode, TextNode, Frame } from "@/types/ast";

/**
 * Escapes special characters in JSX text content
 */
function escapeJSX(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates Tailwind classes for flex layout
 */
function getFlexTailwindClasses(flex?: { direction: "row" | "column"; gap: number }): string {
  if (!flex) return "";
  
  const classes = ["flex"];
  
  if (flex.direction === "row") {
    classes.push("flex-row");
  } else {
    classes.push("flex-col");
  }
  
  // Use Tailwind gap classes for common values, otherwise use inline style
  if (flex.gap > 0) {
    // Common gap values in Tailwind
    const gapMap: Record<number, string> = {
      4: "gap-1",
      8: "gap-2",
      12: "gap-3",
      16: "gap-4",
      20: "gap-5",
      24: "gap-6",
      32: "gap-8",
    };
    
    if (gapMap[flex.gap]) {
      classes.push(gapMap[flex.gap]);
    }
  }
  
  return classes.join(" ");
}

/**
 * Generates inline styles object as a string for positioning and dimensions
 */
function getPositionStyles(node: { x: number; y: number; width: number; height: number }, absolute: boolean = true): Record<string, string> {
  const styles: Record<string, string> = {};
  
  if (absolute) {
    styles.position = "absolute";
  }
  
  if (node.x !== 0) styles.left = `${node.x}px`;
  if (node.y !== 0) styles.top = `${node.y}px`;
  if (node.width !== 0) styles.width = `${node.width}px`;
  if (node.height !== 0) styles.height = `${node.height}px`;
  
  return styles;
}

/**
 * Converts style object to JSX style attribute string
 */
function styleObjectToString(styles: Record<string, string>): string {
  if (Object.keys(styles).length === 0) return "";
  
  const stylePairs = Object.entries(styles)
    .map(([key, value]) => `${key}: "${value}"`)
    .join(", ");
  
  return ` style={{ ${stylePairs} }}`;
}

/**
 * Checks if gap should use inline style (not Tailwind)
 */
function needsGapStyle(flex?: { direction: "row" | "column"; gap: number }): boolean {
  if (!flex || flex.gap === 0) return false;
  
  // Common gap values are handled by Tailwind classes
  const gapMap: Record<number, boolean> = {
    4: true, 8: true, 12: true, 16: true, 20: true, 24: true, 32: true,
  };
  
  return !gapMap[flex.gap];
}

/**
 * Generates JSX for a text node
 */
function generateTextNodeJSX(node: TextNode, indent: number = 2): string {
  const indentStr = " ".repeat(indent);
  const escapedContent = escapeJSX(node.content || "");
  
  // Use <p> for longer content or larger nodes, <span> for short text
  const Tag = node.height > 30 || escapedContent.length > 50 ? "p" : "span";
  
  const positionStyles = getPositionStyles(node, true);
  const styleAttr = styleObjectToString(positionStyles);
  
  return `${indentStr}<${Tag}${styleAttr}>\n${indentStr}  ${escapedContent}\n${indentStr}</${Tag}>`;
}

/**
 * Generates JSX for a container node (recursive)
 */
function generateContainerNodeJSX(node: ContainerNode, indent: number = 2): string {
  const indentStr = " ".repeat(indent);
  
  const flexClasses = getFlexTailwindClasses(node.flex);
  const positionStyles = getPositionStyles(node, true);
  
  // Add gap to inline styles if not using Tailwind gap class
  const styles: Record<string, string> = { ...positionStyles };
  if (node.flex && needsGapStyle(node.flex)) {
    styles.gap = `${node.flex.gap}px`;
  }
  
  const styleAttr = styleObjectToString(styles);
  const classAttr = flexClasses ? ` className="${flexClasses}"` : "";
  
  if (node.children.length === 0) {
    return `${indentStr}<div${classAttr}${styleAttr} />`;
  }
  
  const childrenJSX = node.children
    .map((child) => generateNodeJSX(child, indent + 2))
    .join("\n");
  
  return `${indentStr}<div${classAttr}${styleAttr}>\n${childrenJSX}\n${indentStr}</div>`;
}

/**
 * Generates JSX for a node (container or text)
 */
function generateNodeJSX(node: ASTNode, indent: number = 2): string {
  if (node.type === "text") {
    return generateTextNodeJSX(node, indent);
  }
  if (node.type === "container") {
    return generateContainerNodeJSX(node, indent);
  }
  return "";
}

/**
 * Generates JSX code string for a single frame
 */
export function generateFrameJSX(frame: Frame): string {
  const flexClasses = getFlexTailwindClasses(frame.flex);
  
  const styles: Record<string, string> = {};
  if (frame.width !== 0) styles.width = `${frame.width}px`;
  if (frame.height !== 0) styles.minHeight = `${frame.height}px`;
  
  // Add gap to inline styles if not using Tailwind gap class
  if (frame.flex && needsGapStyle(frame.flex)) {
    styles.gap = `${frame.flex.gap}px`;
  }
  
  const styleAttr = styleObjectToString(styles);
  const classAttr = flexClasses ? ` className="${flexClasses}"` : "";
  
  if (frame.children.length === 0) {
    return `<div${classAttr}${styleAttr}>\n  {/* ${frame.name} - empty frame */}\n</div>`;
  }
  
  const childrenJSX = frame.children
    .map((child) => generateNodeJSX(child, 2))
    .join("\n");
  
  return `<div${classAttr}${styleAttr}>\n${childrenJSX}\n</div>`;
}

/**
 * Generates JSX code strings for all frames in the AST
 * Returns a map of frame IDs to JSX strings
 */
export function generateASTJSX(ast: AST): Record<string, string> {
  const result: Record<string, string> = {};
  
  for (const page of ast.pages) {
    for (const frame of page.frames) {
      result[frame.id] = generateFrameJSX(frame);
    }
  }
  
  return result;
}

/**
 * Generates a complete Next.js component code string for all frames
 */
export function generateComponentCode(ast: AST, componentName: string = "FigmaComponent"): string {
  const frames = ast.pages.flatMap((page) => page.frames);
  
  if (frames.length === 0) {
    return `export default function ${componentName}() {\n  return <div>No frames to render</div>;\n}`;
  }
  
  const frameJSX = frames.map((frame) => generateFrameJSX(frame)).join("\n\n");
  
  return `export default function ${componentName}() {\n  return (\n    <div>\n${frameJSX.split("\n").map((line) => `      ${line}`).join("\n")}\n    </div>\n  );\n}`;
}
