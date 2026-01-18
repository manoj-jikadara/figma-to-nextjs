/**
 * Pure parser function to convert raw Figma JSON into normalized UI AST
 * Server-side only, no React/JSX dependencies
 */

import type { AST, ASTNode, ContainerNode, TextNode, Frame, Page, FlexLayout } from "@/types/ast";

/**
 * Raw Figma JSON types (partial, only what we need)
 */
interface FigmaNode {
  id: string;
  name: string;
  type: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  children?: FigmaNode[];
  characters?: string; // TEXT nodes
  layoutMode?: "HORIZONTAL" | "VERTICAL"; // Auto-layout
  itemSpacing?: number; // Auto-layout gap
  [key: string]: any; // Allow other Figma properties we ignore
}

interface FigmaPage {
  id: string;
  name: string;
  children?: FigmaNode[];
}

interface FigmaFileResponse {
  document?: {
    children?: FigmaPage[];
  };
  [key: string]: any;
}

/**
 * Converts Figma layoutMode to flex direction
 */
function mapLayoutModeToDirection(layoutMode?: string): "row" | "column" | undefined {
  if (layoutMode === "HORIZONTAL") return "row";
  if (layoutMode === "VERTICAL") return "column";
  return undefined;
}

/**
 * Extracts flex layout from Figma node
 */
function extractFlexLayout(node: FigmaNode): FlexLayout | undefined {
  const direction = mapLayoutModeToDirection(node.layoutMode);
  if (!direction) return undefined;

  return {
    direction,
    gap: node.itemSpacing ?? 0,
  };
}

/**
 * Infers semantic type for a text node based on dimensions and content
 */
function inferTextSemantic(height: number, content: string): "heading" | "text" {
  const charCount = content.length;
  if (height > 32 && charCount < 40) {
    return "heading";
  }
  return "text";
}

/**
 * Converts a Figma node to AST node
 */
function parseNode(figmaNode: FigmaNode): ASTNode | null {
  const { id, name, type, x = 0, y = 0, width = 0, height = 0 } = figmaNode;

  // Support FRAME, GROUP, RECTANGLE as containers
  if (type === "FRAME" || type === "GROUP" || type === "RECTANGLE") {
    const children: ASTNode[] = [];
    
    if (figmaNode.children) {
      for (const child of figmaNode.children) {
        const parsedChild = parseNode(child);
        if (parsedChild) {
          children.push(parsedChild);
        }
      }
    }

    const flex = extractFlexLayout(figmaNode);

    const container: ContainerNode = {
      id,
      name,
      type: "container",
      semantic: "container",
      x,
      y,
      width,
      height,
      children,
      ...(flex && { flex }),
    };

    return container;
  }

  // Support TEXT nodes
  if (type === "TEXT") {
    const content = figmaNode.characters || "";
    const semantic = inferTextSemantic(height, content);

    const textNode: TextNode = {
      id,
      name,
      type: "text",
      semantic,
      x,
      y,
      width,
      height,
      content,
    };

    return textNode;
  }

  // Ignore unsupported node types
  return null;
}

/**
 * Converts a Figma page to AST Page
 */
function parsePage(figmaPage: FigmaPage): Page {
  const frames: Frame[] = [];

  if (figmaPage.children) {
    for (const child of figmaPage.children) {
      // Only process FRAME nodes as top-level frames
      if (child.type === "FRAME") {
        const { id, name, x = 0, y = 0, width = 0, height = 0 } = child;

        const children: ASTNode[] = [];
        if (child.children) {
          for (const nodeChild of child.children) {
            const parsed = parseNode(nodeChild);
            if (parsed) {
              children.push(parsed);
            }
          }
        }

        const flex = extractFlexLayout(child);

        const frame: Frame = {
          id,
          name,
          x,
          y,
          width,
          height,
          children,
          ...(flex && { flex }),
        };

        frames.push(frame);
      }
    }
  }

  return {
    id: figmaPage.id,
    name: figmaPage.name,
    frames,
  };
}

/**
 * Main parser function: converts raw Figma JSON to AST
 */
export function parseFigmaToAST(figmaJson: FigmaFileResponse): AST {
  const pages: Page[] = [];

  // Extract pages from document
  const figmaPages = figmaJson.document?.children || [];

  for (const figmaPage of figmaPages) {
    const page = parsePage(figmaPage);
    pages.push(page);
  }

  return { pages };
}
