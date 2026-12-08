<p align="center"><img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" /></p>

# Nebruma for bat and delta

A dark, vibrant space colour scheme for [`bat`](https://github.com/sharkdp/bat) and [`git-delta`](https://github.com/dandavison/delta), with a light flavour. Generated from [`@nebruma/palette`](https://github.com/nebruma/palette) with comprehensive TextMate syntax and diff scopes plus ready-to-include `git-delta` presets.

| Flavour | Appearance | `bat` theme | `git-delta` feature |
| --- | --- | --- | --- |
| **Nebruma Dark** | dark (default) | `Nebruma Dark` | `nebruma-dark` |
| **Nebruma Light** | light | `Nebruma Light` | `nebruma-light` |

## Install

### bat

Copy the `.tmTheme` files into `bat`'s themes directory and rebuild the syntax cache:

```sh
mkdir -p "$(bat --config-dir)/themes"
cp themes/*.tmTheme "$(bat --config-dir)/themes/"
bat cache --build
```

Verify that both flavours appear in `bat --list-themes`, then set the default in `$(bat --config-dir)/config`:

```sh
--theme="Nebruma Dark"
# or: --theme="Nebruma Light"
```

### git-delta

Install the `bat` themes above (which `delta` shares). Then clone this repository, include `nebruma.gitconfig` in `~/.gitconfig` and activate your preferred feature:

```sh
git clone https://github.com/nebruma/bat ~/.local/share/nebruma/bat
```

```ini
[include]
    path = ~/.local/share/nebruma/bat/nebruma.gitconfig

[delta]
    features = nebruma-dark
    # or: features = nebruma-light
```

## Develop

```sh
npm install
npm run build   # regenerate themes/*.tmTheme and nebruma.gitconfig
npm test        # validate .tmTheme files with plutil -lint and nebruma.gitconfig with git config
```

## Licence

MIT
