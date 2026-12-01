# slides-restructs

HTML/SVG reconstructions of presentation decks, published with GitHub Pages.

## Decks

| Deck | Path | Frames |
| --- | --- | --- |
| LemonTel · The AI Ready Enterprise | `lemontel-ai-ready-enterprise/` | 121 |

## Experiments

| Experiment | Path |
| --- | --- |
| Three.js playground (floating 3D shapes) | `three-playground/` |
| Makeup artist demo (editorial 3D lipstick, fictional content) | `makeup-3d-demo/` |

## Structure

Each deck lives in its own folder:

- `index.html` - deck shell
- `deck.css` - slide styles
- `deck.js` - renderer
- `data.js` - frame data and asset map
- `assets/` - captured software/chat screens (static images, no people)

To add another deck, copy the folder pattern and register it in the table above and in the root `index.html`.
