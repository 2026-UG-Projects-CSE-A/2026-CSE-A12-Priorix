# PRIORIX — Experiment 01: Dataset Predictive Signal Validation

## 1. Experiment Configuration
- **Dataset**: `C:\Users\ULLAS\.cache\kagglehub\datasets\suraj520\customer-support-ticket-dataset\versions\1\customer_support_tickets.csv` (read-only)
- **Random seed**: `42`
- **Input features**: `Ticket Subject, Ticket Description` (no post-resolution fields)
- **Split sizes (grouped by normalized description)**: Train `5923`, Validation `1294`, Test `1252`
- **Leakage check**: Verified 0 overlapping normalized descriptions across train/val/test.

## 2. Dataset Quality Report
- **Total rows**: 8469
- **Unique normalized descriptions**: 8066
- **Repeated description groups**: 54 (403 extra duplicate rows)
- **Repeated groups with conflicting `Ticket Type`**: 49
- **Repeated groups with conflicting `Ticket Priority`**: 49
- **Rows containing template placeholders (`{...}`)**: 8469 (100.00%) — counts: `{'{product_purchased}': 13873, '{Product_id}': 4, '{error_message}': 472, '{number}': 1, '{item}': 3, '{Product_purchased}': 18, '{product_purchased_id}': 3, '{product_id}': 52, '{item_category}': 1, '{product}': 13, '{user}': 1, '{user_id}': 2, '{app_id}': 2, '{product_purchased_at}': 1, '{product_purchased_subsidized}': 1, '{name}': 9, '{product_available}': 1, '{product_cred_id_id}': 1, '{product_purchased_count}': 1, '{Product_Purchased_}': 1, '{product_paydirt}': 1, '{_product_id}': 1, '{product_product_purchased}': 3, '{Product_Purchased}': 2, '{Product_purchased_account_loggedIn}': 1, '{product_name}': 34, '{product_price}': 13, '{product_time}': 1, '{product_for_all}': 2, '{product_purchased_value}': 2, '{product_add}': 1, '{product_product_name}': 1, '{Product}': 6, '{product_product_changed}': 1, '{hashtag}': 1, '{purchase}': 1, '{product_item}': 3, '{product_item_name}': 1, '{product_product}': 6, '{product_purchases}': 6, '{device_name}': 1, '{product_ref}': 1, '{purchases}': 1, '{product_purchase}': 3, '{tiddlers_id}': 1, '{product_finance_addresses}': 1, '{product_description}': 1, '{item_name}': 2, '{my_device_id}': 1, '{customer_address}': 1, '{purchase_code}': 1, '{purchase_price}': 1, '{product_selected}': 2, '{products_purchased}': 3, '{ProductId}': 2, '{ProductID}': 3, '{value}': 2, '{title}': 1, '{id}': 6, '{product_sub_featured_image}': 1, '{content}': 2, '{product_purchased_info}': 1, '{product_sold}': 1, '{product_purchased_name}': 2, '{purchased_name}': 1, '{model}': 2, '{product_purchased_number}': 1, '{product_purchased_payment}': 1, '{product_purchased_product}': 1, '{i}': 1, '{product_type}': 4, '{product_name_format}': 1, '{product_featured_image_url}': 1, '{Product_name}': 2, '{app_number}': 1, '{manufacturer}': 1, '{Name}': 1, '{product_not_applied}': 1, '{sizes_for_trucular}': 1, '{0}': 2, '{Version}': 1, '{ProductKey}': 1, '{String}': 1, '{CultureVariant}': 1, '{citations}': 1, '{productID}': 1, '{input_order_key}': 1, '{product_size}': 1, '{rpi}': 1, '{rxpi}': 1, '{product_paid}': 3, '{1}': 2, '{product_packaged}': 2, '{Product_Purchased_0}': 1, '{Product_Purchased_1}': 1, '{product_title}': 3, '{ProductPurchases}': 2, '{ProductName}': 2, '{product_purchased_by}': 1, '{product_purchas}': 1, '{product_distributed}': 1, '{product_muted}': 1, '{products_to_count}': 1, '{order_id}': 2, '{url}': 1, '{item_id}': 5, '{product_order}': 1, '{product_num_purchases}': 1, '{Id}': 1, '{product_cannot_trade}': 1, '{order_item}': 1, '{review}': 1, '{review_id}': 3, '{item_purchase}': 1, '{purchase_type}': 1, '{order_name}': 1, '{product_paid_by}': 1, '{input_id}': 1, '{product_url}': 1, '{product_cursed}': 1, '{sommer}': 1, '{Product_Product_Price}': 1, '{product_sell}': 1, '{product_discount}': 1, '{product_product_price}': 1, '{product_request}': 1, '{name_purchased}': 1, '{products}': 2, '{Product_purchases}': 1, '{Product_Purchasing}': 2, '{product_purchased_message}': 1, '{product_value}': 1, '{product_prod}': 1, '{purchased}': 1, '{product_brand}': 1, '{model_name}': 1, '{product_purchasing}': 4, '{product_promo}': 1, '{product_promo_item}': 1, '{product_sell_code}': 1, '{product_store}': 1, '{item_purchased}': 1, '{product_purchased_address}': 1, '{price_tag}': 1, '{product_natures}': 1, '{product_product_id}': 2, '{user_mode}': 1, '{product_ex_name}': 1, '{product_ex_status}': 1, '{product_page}': 1, '{product_props}': 1, '{product_pricing}': 1, '{product_amount}': 1, '{ItemID}': 1, '{product_prepaid}': 1, '{item_price}': 1, '{product_updated}': 2, '{product_category}': 1, '{slowly}': 1, '{product_product_details}': 1, '{product_purchased_device}': 1, '{product_app_id}': 1, '{product_payment}': 1, '{key}': 1, '{product_color}': 1, '{product_purchased_keyword}': 1, '{project_id}': 1, '{application_id}': 1, '{product_refresh_to}': 1, '{review_created}': 1, '{review_total_refresh}': 1, '{this}': 1, '{product_created}': 1, '{product__label}': 1, '{product_purchased_last1}': 1, '{product_purchased_last2}': 1, '{product_purchased_last_updated_day}': 1, '{your_device_id}': 1, '{product_prompt}': 1, '{product_added}': 1, '{Product_Price}': 1, '{order_number}': 1, '{product_product_required}': 1, '{solutions_cancel}': 1, '{product_purchased_1}': 2, '{Purchased}': 1, '{Product_Name}': 2, '{product_purchased_amount}': 1, '{product_purchased_0}': 1, '{product_purchased_2}': 1, '{product_paid_1}': 1}`
- **Obvious subject-vs-type mismatch example**: `Ticket Subject == 'Refund request'` paired with a non-refund `Ticket Type` in 457 rows.

## 3. Ticket Type (5-Class) Results — Test Split
| Model | Accuracy | Macro Precision | Macro Recall | Macro F1 |
| --- | --- | --- | --- | --- |
| Majority Baseline | 0.1893 | 0.0379 | 0.2000 | 0.0637 |
| Shuffled-Label Sanity (TF-IDF + LR) | 0.1997 | 0.1975 | 0.1994 | 0.1973 |
| TF-IDF + Logistic Regression | 0.1813 | 0.1811 | 0.1818 | 0.1808 |

### Confusion Matrix (Ticket Type — Test Split)
| Actual \ Predicted | Billing inquiry | Cancellation request | Product inquiry | Refund request | Technical issue |
| --- | --- | --- | --- | --- | --- |
| **Billing inquiry** | 30 | 62 | 44 | 62 | 56 |
| **Cancellation request** | 41 | 46 | 23 | 61 | 66 |
| **Product inquiry** | 32 | 50 | 50 | 45 | 57 |
| **Refund request** | 54 | 52 | 52 | 49 | 57 |
| **Technical issue** | 42 | 64 | 56 | 49 | 52 |

## 4. Ticket Priority (4-Class) Results — Test Split
| Model | Accuracy | Macro Precision | Macro Recall | Macro F1 |
| --- | --- | --- | --- | --- |
| Majority Baseline | 0.2644 | 0.0661 | 0.2500 | 0.1045 |
| Shuffled-Label Sanity (TF-IDF + LR) | 0.2556 | 0.2548 | 0.2557 | 0.2533 |
| TF-IDF + Logistic Regression | 0.2364 | 0.2353 | 0.2350 | 0.2333 |

### Confusion Matrix (Ticket Priority — Test Split)
| Actual \ Predicted | Critical | High | Low | Medium |
| --- | --- | --- | --- | --- |
| **Critical** | 64 | 81 | 62 | 100 |
| **High** | 63 | 60 | 63 | 98 |
| **Low** | 97 | 75 | 65 | 93 |
| **Medium** | 90 | 79 | 55 | 107 |

## 5. Final Suitability Recommendations
- **Ticket Type (Category Classification)**: **UNSUITABLE** — TF-IDF + Logistic Regression achieves only 0.1813 accuracy and 0.1808 macro F1 on test, barely differing from the majority baseline (0.1893 acc) and shuffled-label sanity check (0.1997 acc, 0.1973 macro F1). The text does not carry genuine predictive signal for this label.
- **Ticket Priority (Priority Prediction)**: **UNSUITABLE** — TF-IDF + Logistic Regression achieves only 0.2364 accuracy and 0.2333 macro F1 on test, barely differing from the majority baseline (0.2644 acc) and shuffled-label sanity check (0.2556 acc, 0.2533 macro F1). The text does not carry genuine predictive signal for this label.
