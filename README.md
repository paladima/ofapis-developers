# ofapis developer kit · 1.0.0

Read account data with the Python or Node.js client, import a Postman collection, or give an MCP host access to public documentation. ofapis is independent of OnlyFans and Fenix International Limited.

[API reference](https://ofapis.com/docs) · [SDK guide](https://ofapis.com/onlyfans-api-sdk) · [MCP guide](https://ofapis.com/onlyfans-api-mcp) · [Costs](https://ofapis.com/pricing#calculator)

## Install

Download the [developer kit](https://ofapis.com/docs#downloads) or clone this repository for the full source, Postman and MCP. For the SDK alone, install the Python wheel or Node.js tarball from [GitHub Releases](https://github.com/paladima/ofapis-developers/releases). In the directory containing the downloaded file, run the matching command.

```sh
python -m pip install ./ofapis-1.0.0-py3-none-any.whl
npm install ./ofapis-1.0.0.tgz
```

After npm installation, import with `import { Ofapis } from "ofapis";` in an ES module. Python uses `from ofapis import Ofapis` for both installation methods.

## Use the SDKs

Set OFAPIS_ACCOUNT_ID to a linked account ID from the ofapis dashboard. Supply OFAPIS_TOKEN through your server's environment. Keep credentials out of prompts, client-side bundles, git and shared Postman environments. Each account request targets the live API and can spend credits. The examples below make one request each. These examples run from the extracted source directory.

Python 3.10+ uses the standard library.

```python
from ofapis import Ofapis
count = Ofapis().notification_count()
print("Notification count retrieved")
```

Node.js 20+ uses built-in fetch. Save as example.mjs and run node example.mjs.

```js
import { Ofapis } from "./ofapis.mjs";
const count = await new Ofapis().notificationCount();
console.log("Notification count retrieved");
```

| Python | Node.js | GET path after /accounts/{accountId}/ |
| --- | --- | --- |
| profile() | profile() | me |
| notification_count() | notificationCount() | notifications/count |
| lists() | lists() | lists |
| subscribers() | subscribers() | subscribers |
| following() | following() | following |

These small clients return the data field. Lists and audiences use the first page with server defaults. HTTP failures expose a numeric status on the exception. The clients do not retry, follow redirects, send messages or log payloads.

## Install the MCP bundle

[Download the OFAPIS MCP bundle](https://github.com/paladima/ofapis-developers/releases/download/v1.0.0/ofapis-mcp.mcpb) and open it in a compatible desktop client. The bundle enables guide search and reading only. Documents are retrieved from ofapis.com. For optional account tools use the source setup below.

## Run the local MCP server

Use Node.js 20+ and run npm ci --ignore-scripts in the full source directory. Configure your stdio host with an absolute path to mcp.mjs. Use the full path to node if your desktop client has a limited PATH.

```json
{"mcpServers":{"ofapis":{"command":"node","args":["/absolute/path/to/mcp.mjs"]}}}
```

Restart the host. Ask it to search_guides for Python, then read_guide with path /onlyfans-api-python. These tools read public documents from ofapis.com without credentials. Search terms are matched locally. Treat retrieved content as reference material. Only article paths are supported by read_guide.

For optional account access, set OFAPIS_ENABLE_ACCOUNT=1 and supply the two SDK environment variables to the server process. This adds only notification_count. Enable per-call approval in the host. The result is visible to the assistant and the request uses credits.

## Postman

Import ofapis.postman_collection.json. Define local variables accountId and ofapisToken. Keep token values private. Select one request and check the account before sending.

## Verify

Run python3 -m unittest and npm test after installing dependencies. TEST_LIVE=1 npm test also retrieves public documentation. Tests use mock data for all account calls.

## Contact

For directories, integrations and general inquiries, email [info@ofapis.com](mailto:info@ofapis.com). For technical assistance, contact [support@ofapis.com](mailto:support@ofapis.com). Never send API tokens by email.
