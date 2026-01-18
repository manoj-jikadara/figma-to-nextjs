"use client";

import React from "react";
import type { AST, ASTNode, ContainerNode, TextNode, Frame } from "@/types/ast";

interface ASTRendererProps {
  ast: AST;
}

/**
 * Gets semantic debug outline style based on semantic type
 */
function getSemanticOutlineStyle(semantic: string): React.CSSProperties {
  switch (semantic) {
    case "heading":
      return { outline: "2px solid #3b82f6", outlineOffset: "-2px" }; // blue
    case "text":
      return { outline: "2px solid #10b981", outlineOffset: "-2px" }; // green
    case "container":
      return { outline: "2px dashed #9ca3af", outlineOffset: "-2px" }; // gray dashed
    default:
      return {};
  }
}

/**
 * Renders a text node as span or p
 */
function renderTextNode(node: TextNode): React.ReactNode {
  const style: React.CSSProperties = {
    position: "absolute",
    left: `${node.x}px`,
    top: `${node.y}px`,
    width: `${node.width}px`,
    height: `${node.height}px`,
    overflow: "hidden",
    ...getSemanticOutlineStyle(node.semantic),
  };

  // Use p for standalone text, span for inline
  const Tag = node.height > 30 ? "p" : "span";

  return (
    <Tag key={node.id} style={style} title={`${node.name} (${node.semantic})`}>
      {node.content || ""}
    </Tag>
  );
}

/**
 * Renders a container node with its children
 */
function renderContainerNode(node: ContainerNode): React.ReactNode {
  const hasFlex = !!node.flex;
  
  const style: React.CSSProperties = {
    position: "absolute",
    left: `${node.x}px`,
    top: `${node.y}px`,
    width: `${node.width}px`,
    height: `${node.height}px`,
    overflow: "hidden",
    ...getSemanticOutlineStyle(node.semantic),
    ...(hasFlex && {
      display: "flex",
      flexDirection: node.flex.direction,
      gap: `${node.flex.gap}px`,
    }),
  };

  return (
    <div key={node.id} style={style} title={`${node.name} (${node.semantic})`}>
      {node.children.map((child) => renderASTNode(child))}
    </div>
  );
}

/**
 * Renders an AST node (container or text)
 */
function renderASTNode(node: ASTNode): React.ReactNode {
  if (node.type === "text") {
    return renderTextNode(node);
  }
  if (node.type === "container") {
    return renderContainerNode(node);
  }
  return null;
}

/**
 * Renders a frame as a positioned container
 */
function renderFrame(frame: Frame): React.ReactNode {
  const hasFlex = !!frame.flex;

  const style: React.CSSProperties = {
    position: "relative",
    left: `${frame.x}px`,
    top: `${frame.y}px`,
    width: `${frame.width}px`,
    height: `${frame.height}px`,
    minHeight: `${frame.height}px`,
    overflow: "auto",
    border: "1px solid #e0e0e0",
    ...(hasFlex && {
      display: "flex",
      flexDirection: frame.flex.direction,
      gap: `${frame.flex.gap}px`,
    }),
  };

  return (
    <div key={frame.id} style={style} title={frame.name}>
      {frame.children.map((child) => renderASTNode(child))}
    </div>
  );
}

/**
 * Main AST Renderer component
 * Renders the entire AST structure into a visual preview
 */
export function ASTRenderer({ ast }: ASTRendererProps) {
  if (!ast || !ast.pages || ast.pages.length === 0) {
    return <div>No pages to render</div>;
  }

  return (
    <div style={{ padding: "20px", backgroundColor: "#f5f5f5" }}>
      {ast.pages.map((page) => (
        <div key={page.id} style={{ marginBottom: "40px" }}>
          <h3 style={{ marginBottom: "10px", fontSize: "16px", fontWeight: "bold" }}>
            {page.name}
          </h3>
          <div style={{ position: "relative", backgroundColor: "#fff" }}>
            {page.frames.map((frame) => renderFrame(frame))}
          </div>
        </div>
      ))}
    </div>
  );
}
