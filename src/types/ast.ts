/**
 * Internal UI AST types for normalized Figma representation
 */

export type NodeType = "container" | "text";

export type SemanticType = "container" | "text" | "heading";

export type FlexDirection = "row" | "column";

export interface FlexLayout {
  direction: FlexDirection;
  gap: number;
}

export interface BaseNode {
  id: string;
  name: string;
  type: NodeType;
  semantic: SemanticType;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ContainerNode extends BaseNode {
  type: "container";
  children: ASTNode[];
  flex?: FlexLayout;
}

export interface TextNode extends BaseNode {
  type: "text";
  content: string;
}

export type ASTNode = ContainerNode | TextNode;

export interface Page {
  id: string;
  name: string;
  frames: Frame[];
}

export interface Frame {
  id: string;
  name: string;
  children: ASTNode[];
  x: number;
  y: number;
  width: number;
  height: number;
  flex?: FlexLayout;
}

export interface AST {
  pages: Page[];
}
