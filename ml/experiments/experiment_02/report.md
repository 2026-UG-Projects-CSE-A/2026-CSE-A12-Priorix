# PRIORIX — Experiment 02: Bitext Customer Support Dataset Inspection

## 1. Dataset Overview & Schema
- **Dataset**: `bitext/Bitext-customer-support-llm-chatbot-training-dataset`
- **Available splits**: `train` only (`26,872` records)
- **Columns (`5`, all `str`, `0` missing values)**:
  - `instruction`: Customer query / utterance (**text input**)
  - `category`: Coarse domain category (`11` unique values)
  - `intent`: Fine-grained customer intent (`27` unique values)
  - `flags`: Bitext linguistic/generation tags (e.g. `BL`, `BLQ`, `BIL`, `W`, `Z`)
  - `response`: Reference assistant reply (post-input; not used as a classification input)

## 2. Data Quality, Duplicates & Balance
- **Missing values**: `0` across all columns.
- **Exact duplicate `instruction` texts**: `2,237`
- **Normalized duplicate `instruction` texts** (lowercased, whitespace-collapsed): `2,598`
- **Conflicting labels for repeated normalized texts**:
  - `intent` conflicts: **`0`**
  - `category` conflicts: **`0`**
- **Class balance (27 intents)**: `950` (`check_cancellation_fee`) to `1,000` (`check_invoice`, `complaint`, `contact_customer_service`, `edit_account`, `switch_account`) — imbalance ratio `1.05x`.
- **Placeholders**: `6,670` rows contain template placeholders such as `{{Order Number}}` (`2,907`), `{{Account Type}}` (`1,011`), `{{Person Name}}` (`887`), `{{Account Category}}` (`822`), `{{Refund Amount}}` (`624`).
- **Linguistic noise**: Some records intentionally include typos (`Z` flag) or profanity (`W` flag, e.g., `"bloody"`, `"fucking"`, `"goddamn"`).

## 3. Category & Intent Distributions

### Coarse Categories (`11`)
| Category | Count |
| --- | ---: |
| `ACCOUNT` | 5,986 |
| `ORDER` | 3,988 |
| `REFUND` | 2,992 |
| `INVOICE` | 1,999 |
| `CONTACT` | 1,999 |
| `PAYMENT` | 1,998 |
| `FEEDBACK` | 1,997 |
| `DELIVERY` | 1,994 |
| `SHIPPING` | 1,970 |
| `SUBSCRIPTION` | 999 |
| `CANCEL` | 950 |

### Representative Examples by Intent (`27` intents)
- `cancel_order` (`998`): *"question about cancelling order {{Order Number}}"*
- `change_order` (`997`): *"modifying purchase {{Order Number}}"*
- `place_order` (`998`): *"how do I order a product?"*
- `track_order` (`995`): *"ETA of purchase {{Order Number}}"*
- `get_refund` (`997`): *"i do not know what i have to do to get my money back"*
- `track_refund` (`998`): *"can I see if there is anything new on the reimbursement?"*
- `check_refund_policy` (`997`): *"help me check your money bck guarantee"*
- `payment_issue` (`999`): *"i cant make a payment where can i notify of an error"*
- `check_payment_methods` (`999`): *"I try to list your available payment methoids"*
- `check_invoice` (`1,000`): *"show me invoice{{Invoice Number}}"*
- `get_invoice` (`999`): *"want assistance to download invoice #85632"*
- `recover_password` (`995`): *"can I reset the PIN of my user profile?"*
- `registration_problems` (`999`): *"I need support with my sign-up"*
- `create_account` (`997`), `delete_account` (`995`), `edit_account` (`1,000`), `switch_account` (`1,000`)
- `contact_customer_service` (`1,000`), `contact_human_agent` (`999`)
- `complaint` (`1,000`), `review` (`997`)
- `delivery_options` (`995`), `delivery_period` (`999`)
- `change_shipping_address` (`973`), `set_up_shipping_address` (`997`)
- `newsletter_subscription` (`999`), `check_cancellation_fee` (`950`)

## 4. Mapping Assessment to PRIORIX Categories

| PRIORIX Category | Bitext Coverage | Assessment |
| --- | --- | --- |
| **Refund Request** | `get_refund`, `track_refund`, `check_refund_policy` (`REFUND`) | **Direct match** (`2,992` rows). |
| **Account Access** | `recover_password`, `registration_problems`, plus account lifecycle (`create_account`, `edit_account`, `delete_account`, `switch_account`) | **Strong match** (`recover_password` & `registration_problems` are exact; the other 4 are general account management). |
| **Payment Issue** | `payment_issue`, `check_payment_methods` (`PAYMENT`); billing-adjacent `check_invoice`, `get_invoice` (`INVOICE`) | **Strong match** for `payment_issue`; `check_payment_methods` and `INVOICE` intents are payment/billing-adjacent and require explicit taxonomy rules. |
| **Other / General Inquiry** | `contact_customer_service`, `contact_human_agent`, `review`, `complaint`, `newsletter_subscription` | **Moderate match**; e-commerce logistics intents (`ORDER`, `DELIVERY`, `SHIPPING`, `CANCEL`) are distinct domains and should not be silently merged without an explicit mapping decision. |
| **Technical Issue** | *None* | **Unmappable / Missing** — Bitext contains no technical bug, crash, or troubleshooting category/intent. |

## 5. Priority / Urgency Labels
- **No genuine priority or urgency labels exist** in Bitext.
- The `flags` column encodes linguistic generation properties (e.g. `B`, `L`, `Q`, `W`, `Z`) and must **not** be treated as priority.

## 6. Final Suitability Verdict
- **PRIORIX Category Classification**: **PARTIALLY SUITABLE (requires supplementation & deduplication)** — Bitext has clean, conflict-free labels and covers `Refund Request`, `Account Access`, `Payment Issue`, and general inquiries well, **but it has zero `Technical Issue` examples** and `2,598` normalized duplicate texts that must be deduplicated/grouped before splitting.
- **PRIORIX Priority Prediction**: **UNSUITABLE** — Contains no priority or urgency labels.
