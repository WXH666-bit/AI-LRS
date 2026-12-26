# MASK / LIE · AI 狼人杀 · AI Werewolf

[简体中文](#简体中文) · [English](#english) · [截图 / Screenshots](#screenshots) · [模型配置 / Models](#models)

一款在本地运行的文字狼人杀游戏。给每个 AI 座位分配不同的模型和人格，亲自入局找狼，或在观战席看 AI 互相推理、辩护和投票。

A local, text-based Werewolf game for 6, 9 or 12 players. Give each AI its own model and personality, then take a seat or watch the AIs argue their way to a verdict. The game interface is in Chinese.

![MASK / LIE 主菜单，红色夜空下的白狼面具 · Main menu with a white wolf mask against a red sky](assets/screenshots/menu.jpg)

## Screenshots

| 选择对局 · Choose a table | 身份揭晓 · Reveal your role |
| :---: | :---: |
| ![6、9、12 人局选项 · Table sizes](assets/screenshots/create.jpg) | ![猎人身份卡 · Hunter role card](assets/screenshots/identity.jpg) |
| **夜间行动 · Night actions** | **白天发言 · Day discussion** |
| ![9 人局夜间行动 · Nine-player night phase](assets/screenshots/nine.jpg) | ![6 人局发言记录 · Six-player discussion](assets/screenshots/desktopgame.jpg) |

对局截图来自本地模拟局。管理员观战时可见所有身份，普通观众在对局中看不到身份牌。

These screenshots use a local mock model. The admin spectator view shows all roles. Regular spectators see hidden roles only after the game ends.

## 简体中文

[快速开始](#快速开始) · [对局规则](#对局规则) · [常见问题](#常见问题) · [开发与测试](#development)

### 快速开始

在 Windows 上安装 Python 3.11+、Node.js 和 npm，在项目根目录打开命令提示符（CMD）。

1. 首次运行 `setup.cmd`，创建 `.venv` 并安装前后端依赖。
2. 若根目录还没有 `.env`，将 [`.env.example`](.env.example) 复制为 `.env`。首次启动前设置自己的 `APP_SECRET_KEY` 和管理员密码，详见[配置说明](#configuration)。
3. 运行 `python run.py`，打开 [http://localhost:3000](http://localhost:3000)。启动器会自动使用项目虚拟环境，按 `Ctrl+C` 可同时停止前后端。

也可以双击 `start.cmd` 在两个窗口分别启动服务。只检查启动环境时，运行 `python run.py --check`。

### 第一局怎么玩

1. **连接模型**。使用管理员账号登录，未自定义时默认为 `admin` / `admin123`。在「模型配置」中添加并启用[模型](#models)，保存后点击「测试连接」。想让不同座位有各自的发言习惯，可在「AI 人格」里创建人格。
2. **选择座位**。点击「开始游戏」，选择 6、9 或 12 人局并点击「创建并进入房间」。想亲自玩就点击「加入游戏」和「准备」。想看全 AI 对局就留在观战席。
3. **补齐玩家**。房主可以逐个配置 AI，也可以点击「AI 补齐所有空位」。全员准备好后点击「开始游戏」。
4. **复盘**。结束后打开「历史档案」，沿时间线查看发言、投票和身份。模型表现按模型名汇总，显示 JSON 解析成功次数、记录回合数和含重试的平均耗时。解析成功只说明输出格式可读。

**想先看看动效？** 在另一个 CMD 窗口从项目根目录运行下方命令，并按[模型表](#models)的「本地模拟」一行添加模型。模拟服务按预设规则行动，无需真实 API Key。

```cmd
.venv\Scripts\python.exe backend\mock_model.py
```

「演出设置」默认使用完整演出，也可以手动切换精简或极速模式，仅影响本机画面。房主可独立暂停、继续或调速。暂停会保留真人剩余行动时间。1×、2× 和快进将每组 AI 行动前的等待设为 1.6 秒、0.8 秒和 0 秒，真人时限与模型响应速度不变。

### 对局规则

| 人数 | 狼人 | 预言家 | 女巫 | 猎人 | 守卫 | 平民 | 警长竞选 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| 6 | 2 | 1 | 1 | 0 | 0 | 2 | 无 |
| 9 | 3 | 1 | 1 | 1 | 0 | 3 | 有 |
| 12 | 4 | 1 | 1 | 1 | 1 | 4 | 有 |

好人放逐或消灭所有狼人即获胜。狼人消灭全部平民或全部神职即获胜。

- **狼人**夜间私聊并投票击杀，平票则无人被袭击。白天发言时可以自爆，对局随即进入夜晚。
- **预言家**每晚可查验一人，结果只显示好人或狼人。
- **女巫**有一瓶解药和一瓶毒药，每晚最多用一瓶，只有首夜能自救。
- **猎人**被狼击杀或遭放逐时可以开枪，被毒杀时无法开枪。
- **守卫**不能连续两夜守护同一人。同一目标同时受到守护和解药救治时仍会出局。
- **警长**在首夜后选出，首轮放逐投票计 1.5 票，死亡后可以移交或撕毁警徽。竞选或放逐平票时，平票者发言后重投。再次平票则本局无警长或当天无人出局。

### 常见问题

- **白屏或无法连接**。检查[后端健康状态](http://127.0.0.1:8000/health)是否返回 `"ok": true`，并查看前端终端报错。默认端口为 3000 和 8000。
- **AI 一直跳过发言**。检查座位使用的模型是否启用，点击「测试连接」确认凭据有效。若原配置已删除，在大厅重新配置 AI 座位。
- **提示已有未结束的对局**。同一时间只能有一场活动对局。从主菜单返回房间或继续对局，结束后再开新局。后端重启时会从快照恢复未结束的对局。
- **端口占用**。先关闭占用端口的旧服务。若修改端口，请同步更新启动命令、前端 `NEXT_PUBLIC_API_BASE` 和后端 `CORS_ORIGINS`。

## English

[Quick start](#quick-start) · [Rules](#rules) · [Troubleshooting](#troubleshooting) · [Development](#development)

### Quick start

On Windows, install Python 3.11+, Node.js and npm. Open Command Prompt (CMD) in the project root.

1. Run `setup.cmd` once to create the Python virtual environment and install the backend and frontend dependencies.
2. If you don’t have a root `.env` file, copy [`.env.example`](.env.example) to `.env`. Set your own `APP_SECRET_KEY` and admin password before the first launch. See [Configuration](#configuration).
3. Run `python run.py` and open [http://localhost:3000](http://localhost:3000). The launcher uses the project’s virtual environment. Press `Ctrl+C` to stop both services.

You can also double-click `start.cmd` to launch the services in separate windows. Run `python run.py --check` to check the environment without starting either service.

### Play your first game

1. **Connect a model.** Sign in as the administrator. The default credentials are `admin` / `admin123` unless you changed them during setup. Open **模型配置** (Models), add and enable a [model](#models), save it, then click **测试连接** (Test connection). Use **AI 人格** (AI personas) to give players different speaking styles.
2. **Choose a table.** Click **开始游戏** (Start game), choose 6, 9 or 12 players and click **创建并进入房间** (Create and enter room). To play, click **加入游戏** (Join) and **准备** (Ready). To watch an all-AI game, stay in the spectator seat.
3. **Fill the seats.** The host can configure each AI individually or click **AI 补齐所有空位** (Fill empty seats with AI). Once everyone is ready, click **开始游戏**.
4. **Review the evidence.** Open **历史档案** (Archive) after the game to follow the discussion, votes and role reveals. The replay groups recorded turns, successful JSON parses and average latency including retries by model name. A successful parse tells you only that the response was readable.

**Want to try the animations without a provider account?** Run the following command in a second CMD window from the project root. Add the **Local mock** entry from the [model table](#models). It follows scripted rules and needs no real API key.

```cmd
.venv\Scripts\python.exe backend\mock_model.py
```

**演出设置** (Animations) defaults to full effects. You can switch to shorter animations or instant transitions on your device. The host controls the pace of the game separately. Pausing preserves the time left on human turns. At 1×, 2× and fast-forward, each group of AI actions waits 1.6, 0.8 or 0 seconds respectively. Human turn limits and model response times stay the same.

### Rules

| Players | Wolves | Seer | Witch | Hunter | Guard | Villagers | Sheriff election |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| 6 | 2 | 1 | 1 | 0 | 0 | 2 | No |
| 9 | 3 | 1 | 1 | 1 | 0 | 3 | Yes |
| 12 | 4 | 1 | 1 | 1 | 1 | 4 | Yes |

The town wins by eliminating every wolf. The wolves win by eliminating either all ordinary villagers or all special town roles.

- **Wolves** chat privately at night and vote on a victim. A tie means no attack. A wolf can reveal itself and die during daytime speeches to bring on the next night.
- **The Seer** can check one player each night and learns only whether that player is a wolf.
- **The Witch** has one antidote and one poison for the whole game. She can use one potion per night and save herself only on the first night.
- **The Hunter** can shoot another player when killed by wolves or voted out. Poison prevents the shot.
- **The Guard** cannot protect the same player on consecutive nights. A player who receives both protection and the antidote still dies.
- **The Sheriff** is elected after the first night. The Sheriff’s vote counts as 1.5 in the first round of an elimination vote. On death, the Sheriff can pass on or destroy the badge. A tie in an election or elimination triggers speeches and a runoff. Another tie leaves the office vacant or ends the day without an elimination.

### Troubleshooting

- **Blank page or connection error.** Check that the [health endpoint](http://127.0.0.1:8000/health) returns `"ok": true` and inspect the frontend terminal. The default ports are 3000 and 8000.
- **AI players keep skipping turns.** Check that their model is enabled and use **测试连接** to verify the credentials. If you deleted a model, reassign the affected seats in the lobby.
- **A game is already active.** Only one game can run at a time. Return to the lobby or resume the game from the main menu. Finish it before creating another. The backend restores unfinished games from a snapshot on restart.
- **Port already in use.** Stop the old service first. If you change ports, update the launch commands, the frontend’s `NEXT_PUBLIC_API_BASE` and the backend’s `CORS_ORIGINS` together.

## Models

| 服务 / Provider | 协议 / Protocol | Base URL | 模型名示例 / Example model ID |
| --- | --- | --- | --- |
| 本地模拟 / Local mock | `openai_compatible` | `http://127.0.0.1:8899/v1` | `mock` |
| 商汤日日新 / SenseNova | `openai_compatible` | `https://token.sensenova.cn/v1` | `sensenova-6.8-flash-lite` |
| OpenAI | `openai_compatible` | `https://api.openai.com/v1` | `gpt-4o` |
| DeepSeek | `openai_compatible` | `https://api.deepseek.com/v1` | `deepseek-chat` |
| 豆包 / Volcengine Ark | `openai_compatible` | `https://ark.cn-beijing.volces.com/api/v3` | `doubao-seed-1-6-250615` |
| 阿里云百炼 / Qwen | `openai_compatible` | `https://dashscope.aliyuncs.com/compatible-mode/v1` | `qwen-max` |
| 智谱 / GLM | `openai_compatible` | `https://open.bigmodel.cn/api/paas/v4` | `glm-4-plus` |
| Anthropic | `anthropic_messages` | `https://api.anthropic.com` | 账号可用的 Claude 模型 ID / A Claude model ID available to your account |

**模型配置**。本地模拟服务的 API Key 填 `mock` 即可。使用外部服务时，请填写自己的 API Key 和账号可用的模型 ID。豆包可填火山方舟推理接入点 ID（如 `ep-xxxxxxxx`）或带版本的模型名。对商汤官方接口的 SenseNova 6 系列，应用在对局和连接测试时关闭思考模式，为短回合的动作输出保留额度。

**Model setup.** Enter `mock` in the API key field for the local mock server. For external providers, use your own API key and a model ID available to your account. Volcengine Ark accepts an endpoint ID such as `ep-xxxxxxxx` or a versioned model name. For SenseNova 6 models on the official endpoint, the app disables thinking during games and connection tests to leave room for the action in short responses.

## Configuration

| 根目录 `.env` / Root `.env` | 中文 | English |
| --- | --- | --- |
| `APP_SECRET_KEY` | 用于加密存入 SQLite 的模型 API Key。首次使用前请设置为自己的随机密钥。 | Set a private random value before first use. It encrypts provider API keys stored in SQLite. |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | 首次创建管理员时使用，默认用户名为 `admin`，密码留空时为 `admin123`。 | Used when creating the first admin account. The default username is `admin`. A blank password falls back to `admin123`. |
| `HUMAN_ACTION_TIMEOUT` | 真人发言或行动时限，默认 45 秒。 | Human speech and action limit in seconds. Defaults to 45. |

旧版配置若使用 `SECRET_KEY` 加密，请保留原值。新写入的 API Key 优先使用 `APP_SECRET_KEY`。更换密钥前，请确认能重新提供原有 API Key。请勿提交 `.env` 或本地数据库。

Keep the original `SECRET_KEY` if earlier versions used it to encrypt credentials. New entries use `APP_SECRET_KEY` when set. Make sure you can re-enter your provider keys before changing the encryption key. Keep `.env` and the local database out of Git.

## Development

| 组件 / Component | 技术 / Stack |
| --- | --- |
| 前端 / Frontend | Next.js 15 · React 19 · TypeScript · Tailwind CSS |
| 后端 / Backend | FastAPI · SQLAlchemy (async) · SQLite (WAL) · WebSocket |
| 运行环境 / Runtime | Python `.venv` · Node.js · npm |

支持一场活动对局，最多 12 名玩家和约 20 名本地观众。服务端使用 `asyncio.Lock` 串行处理状态变更，事件和快照写入 SQLite，便于重启后恢复。

The server supports one active game with up to 12 players and about 20 local spectators. An `asyncio.Lock` serializes state changes. SQLite stores events and snapshots for recovery after a restart.

### 目录结构 / Project layout

```text
AI_LRS/
├── backend/
│   ├── app/
│   │   ├── api/         # REST + WebSocket
│   │   ├── ai/          # 模型适配、提示词与编排 / Adapters, prompts and AI turns
│   │   ├── game/        # 规则、状态机与事件 / Rules, state machine and events
│   │   ├── services/    # 对局管理与消息分发 / Game manager and WebSocket hub
│   │   └── main.py      # FastAPI 入口 / FastAPI entry point
│   ├── tests/           # 回归测试 / pytest regression tests
│   ├── mock_model.py    # 本地模拟服务 / Local mock server
│   └── alembic/         # 数据库迁移 / Database migrations
├── frontend/            # Next.js
├── assets/screenshots/  # 界面截图 / README screenshots
├── data/                # 本地数据库 / Local SQLite database
├── .env                 # 本地配置 / Local settings
├── run.py               # 启动器 / Launcher
└── setup.cmd / start.cmd
```

### 运行测试 / Running tests

在项目根目录运行以下命令。Run these commands from the project root.

```cmd
cd backend
..\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
..\.venv\Scripts\python.exe -m pytest tests -q
cd ..\frontend
npm run build
```

后端测试覆盖 6、9、12 人局结算、胜负判定、警长竞选与平票重投、私密信息隔离、重复请求、超时转 AI 托管、快照与回合令牌恢复及 REST API。最后一条命令构建前端生产版本。

Backend tests cover all three table sizes, win conditions, Sheriff elections, runoffs, private event visibility, duplicate requests, AI takeover after timeouts, snapshot and turn-token recovery, and the REST API. The final command builds the frontend for production.

[简体中文](#简体中文) · [English](#english) · [截图 / Screenshots](#screenshots)
