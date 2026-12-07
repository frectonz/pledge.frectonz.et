{
  inputs = {
    nixpkgs.url = "https://flakehub.com/f/NixOS/nixpkgs/0.1.*";
    helix-extras.url = "https://flakehub.com/f/frectonz/helix-extras/*";
    helix-extras.inputs.nixpkgs.follows = "nixpkgs";
  };

  outputs =
    {
      self,
      nixpkgs,
      helix-extras,
    }:
    let
      forAllSystems =
        fn:
        let
          systems = [
            "x86_64-linux"
            "aarch64-darwin"
          ];
          overlays = [ helix-extras.overlays.default ];
        in
        nixpkgs.lib.genAttrs systems (
          system:
          fn (
            import nixpkgs {
              inherit system overlays;
            }
          )
        );
    in
    {
      devShells = forAllSystems (
        pkgs:
        let
          helix = pkgs.helix.withConfig {
            settings.editor.lsp.inlay-hints-length-limit = 5;
            servers = {
              nil.enable = true;
              typescript-language-server = {
                enable = true;
                except-features = [ "format" ];
              };
              biome.enable = true;
            };
            languages.typescript.auto-format = true;
            languages.nix = {
              auto-format = true;
              formatter.command = pkgs.lib.getExe pkgs.nixfmt;
            };
          };
        in
        {
          default = pkgs.mkShell {
            packages = [
              pkgs.nodejs_24
              pkgs.pnpm

              helix
            ];
          };
        }
      );

      formatter = forAllSystems (
        pkgs:
        pkgs.treefmt.withConfig {
          runtimeInputs = [ pkgs.nixfmt ];

          settings = {
            on-unmatched = "info";
            formatter.nixfmt = {
              command = "nixfmt";
              includes = [ "*.nix" ];
            };
          };
        }
      );
    };
}
