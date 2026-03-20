/**
 * @file Agl grammar for tree-sitter
 * @author lheido
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "agl",

  extras: ($) => [/\s/, $.comment],

  word: ($) => $.identifier,

  conflicts: ($) => [[$.qualified_name]],

  rules: {
    source_file: ($) =>
      repeat(
        choice(
          $.module_declaration,
          $.import_declaration,
          $.feature_declaration,
          $.impl_declaration,
        ),
      ),

    // -------------------------------------------------------------------------
    // Comments
    // -------------------------------------------------------------------------

    comment: ($) =>
      token(
        choice(
          seq("//", /[^\r\n]*/),
          seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/"),
        ),
      ),

    // -------------------------------------------------------------------------
    // Module declaration
    // -------------------------------------------------------------------------

    module_declaration: ($) => seq("module", field("name", $.identifier)),

    // -------------------------------------------------------------------------
    // Import declaration
    // -------------------------------------------------------------------------

    import_declaration: ($) => choice($.simple_import, $.grouped_import),

    simple_import: ($) => seq("import", field("path", $.qualified_name)),

    grouped_import: ($) =>
      seq(
        "import",
        field("path", $.qualified_name),
        alias(".", $.dot),
        alias("{", $.brace_open),
        field("members", $.import_members),
        alias("}", $.brace_close),
      ),

    import_members: ($) =>
      seq(
        $.import_member,
        repeat(seq(alias(",", $.comma), $.import_member)),
        optional(alias(",", $.comma)),
      ),

    import_member: ($) => field("name", $.identifier),

    // -------------------------------------------------------------------------
    // Feature declaration
    // -------------------------------------------------------------------------

    feature_declaration: ($) =>
      seq(
        optional(field("visibility", $.visibility_modifier)),
        "feature",
        field("name", $.identifier),
        alias("{", $.brace_open),
        repeat($.feature_member),
        alias("}", $.brace_close),
      ),

    feature_member: ($) =>
      choice(
        $.state_declaration,
        $.query_declaration,
        $.action_declaration,
        $.effect_declaration,
        $.view_declaration,
      ),

    // -------------------------------------------------------------------------
    // State declaration
    // -------------------------------------------------------------------------

    state_declaration: ($) =>
      seq(
        optional(field("visibility", $.visibility_modifier)),
        "state",
        field("name", $.identifier),
      ),

    // -------------------------------------------------------------------------
    // Query declaration
    // -------------------------------------------------------------------------

    query_declaration: ($) =>
      seq(
        optional(field("visibility", $.visibility_modifier)),
        "query",
        field("name", $.identifier),
        alias("{", $.brace_open),
        repeat($.relation_clause),
        alias("}", $.brace_close),
      ),

    // -------------------------------------------------------------------------
    // Action declaration
    // -------------------------------------------------------------------------

    action_declaration: ($) =>
      seq(
        optional(field("visibility", $.visibility_modifier)),
        "action",
        field("name", $.identifier),
        alias("{", $.brace_open),
        repeat($.relation_clause),
        alias("}", $.brace_close),
      ),

    // -------------------------------------------------------------------------
    // Effect declaration
    // -------------------------------------------------------------------------

    effect_declaration: ($) =>
      seq(
        optional(field("visibility", $.visibility_modifier)),
        "effect",
        field("name", $.identifier),
        alias("{", $.brace_open),
        repeat($.relation_clause),
        alias("}", $.brace_close),
      ),

    // -------------------------------------------------------------------------
    // View declaration
    // -------------------------------------------------------------------------

    view_declaration: ($) =>
      seq(
        optional(field("visibility", $.visibility_modifier)),
        "view",
        field("name", $.identifier),
        alias("{", $.brace_open),
        repeat($.relation_clause),
        alias("}", $.brace_close),
      ),

    // -------------------------------------------------------------------------
    // Relation clauses
    // -------------------------------------------------------------------------

    relation_clause: ($) =>
      seq(field("relation", $.relation_kind), field("target", $.name_ref)),

    relation_kind: ($) =>
      choice("reads", "updates", "uses", "dispatches", "triggers"),

    // -------------------------------------------------------------------------
    // Impl declaration
    // -------------------------------------------------------------------------

    impl_declaration: ($) =>
      seq(
        "impl",
        field("target_kind", $.impl_target_kind),
        field("target", $.qualified_name),
        field("path", $.string),
      ),

    impl_target_kind: ($) =>
      choice("state", "query", "action", "effect", "view"),

    // -------------------------------------------------------------------------
    // Visibility modifier
    // -------------------------------------------------------------------------

    visibility_modifier: ($) => choice("public", "private"),

    // -------------------------------------------------------------------------
    // Name references
    // -------------------------------------------------------------------------

    name_ref: ($) => $.qualified_name,

    qualified_name: ($) =>
      seq($.identifier, repeat(seq(alias(".", $.dot), $.identifier))),

    // -------------------------------------------------------------------------
    // Primitives
    // -------------------------------------------------------------------------

    identifier: ($) => /[A-Za-z_][A-Za-z0-9_]*/,

    string: ($) => seq('"', /[^"]*/, '"'),
  },
});
