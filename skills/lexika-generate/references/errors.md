# When a `lexika` command fails

With `--json`, a failed command prints `{"error":{"code","message","details"}}` on stdout. The exit code says which kind of failure it is, and `error.code` says exactly what. `error.message` is written for the user: you can pass it on.

| Exit | Meaning | What to do |
| --- | --- | --- |
| 2 | The command line was wrong. Nothing was sent. | Read `error.details` (a model's inputs, the candidates for a name) and correct the command. |
| 3 | Not signed in, or the sign-in ended. | Run `lexika auth login` and tell the user to approve it in the browser. |
| 4 | Lexika refused the request. | See the codes below. |
| 5 | Lexika could not be reached or asked to slow down. | Wait a little and run the same command once more. If it fails again, tell the user. |
| 6 | A generation waited on ended `FAILED` or `CANCELLED`. | Its stars were returned. Report `generation.failure`. |

## Codes behind exit 4

| Code | What it means | What to do |
| --- | --- | --- |
| `PLAN_REQUIRED` | The account is on Lexika's free plan. The CLI works with paid plans. | Tell the user that, once, and stop. |
| `OUT_OF_STAR` | The balance that pays for this workspace is too low. | Tell the user the price and the balance. Offer a cheaper model or setting if one fits. |
| `MEDIA_MODEL_NOT_IN_PLAN` | The payer's plan does not include this model. | Pick a model with `inPlan: true`. |
| `MAX_STARS_EXCEEDED`, `MEDIA_PRICE_CHANGED` | The price is above the ceiling given. | Quote again and tell the user the new price before going on. |
| `MEDIA_INPUT_INVALID` | The model refused the inputs. | `error.details` lists each problem. Fix them and quote again. |
| `MEDIA_GENERATION_LIMIT_REACHED` | Too many generations are running for this user. | Wait for one to finish (`lexika generate list --json`), then try again. |
| `MEDIA_GENERATION_NOT_CANCELLABLE` | The generation already started or ended. | Nothing to do: wait for it with `lexika generate get <id> --wait`. |
| `LIBRARY_FILE_TYPE_REFUSED`, `LIBRARY_FILE_TOO_LARGE` | The file is not a picture, video or audio file the library takes, or it is too big. | Tell the user which file and the limit in the message. |
| `LIBRARY_IMPORT_URL_INVALID`, `LIBRARY_IMPORT_FAILED` | Lexika could not fetch the link. It takes public `https` links only. | Ask for the file itself, or a public link. |
| `LIBRARY_QUOTA_EXCEEDED` | The workspace library is full. | Tell the user: files are removed in the studio's library page. |
| `WORKSPACE_NOT_FOUND` | The chosen workspace is gone or the user left it. | `lexika workspace list`, then ask which to use. |
