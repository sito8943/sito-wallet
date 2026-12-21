# Icons (sito-wallet/web)

## Always use FontAwesome — never emojis or raw Unicode characters

The project uses `@fortawesome/react-fontawesome` with `@fortawesome/free-solid-svg-icons`.

```tsx
// ✅ correct
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWarning } from "@fortawesome/free-solid-svg-icons";

<FontAwesomeIcon icon={faWarning} />

// ❌ wrong — never use emojis in JSX
<span>⚠</span>
```

Common icon/situation mapping:

| Situation                    | Icon                       |
| ---------------------------- | -------------------------- |
| Add                          | `faPlus`                   |
| Warning / offline            | `faWarning`                |
| Success / check              | `faCheckCircle`            |
| Error                        | `faCircleExclamation`      |
| Unread (small dot)           | `faCircle`                 |
| Delete                       | `faTrash`                  |
| Edit                         | `faPencil`                 |
| Sync / refresh               | `faArrowsRotate`           |
| Restore / reopen / reset     | `faRotateLeft`             |
| Transfer between accounts    | `faMoneyBillTransfer`      |
| Assign account               | `faArrowRightArrowLeft`    |
| View transactions            | `faListUl`                 |
| Details list (breakdown)     | `faList`                   |
| Category breakdown           | `faChartPie`               |
| Scan receipt                 | `faReceipt`                |
| Prediction calculator        | `faCalculator`             |
| Download / export            | `faCloudArrowDown`         |
| Upload / import              | `faCloudUpload`            |
| Filter                       | `faFilter`                 |
| Search                       | `faMagnifyingGlass`        |
| External link                | `faArrowUpRightFromSquare` |
| Auto-generated / suggestions | `faWandMagicSparkles`      |

Use one name per glyph: no aliases (`faAdd`, `faTriangleExclamation`,
`faSearch`, `faExternalLink`, `faMagicWandSparkles`).

For `IconButton` specifically, use `@sito/dashboard-app`'s `IconButton` which expects `icon: IconDefinition`.
