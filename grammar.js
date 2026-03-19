/**
 * @file Agl grammar for tree-sitter
 * @author lheido
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "agl",

  rules: {
    // TODO: add the actual grammar rules
    source_file: $ => "hello"
  }
});
