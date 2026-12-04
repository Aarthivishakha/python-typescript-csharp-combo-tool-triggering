# GNU make reads this file by default: use `make build`, `make test`, ... as usual.
# One entry point for the whole app: the TypeScript client (typescript/) calls the C# ASP.NET Core 8 API (csharp/).
# The Python client (python/) calls the same API.
# Targets: install build test test-ts test-csharp test-integration serve check clean
PORT ?= 8081
TOOLS := Tool-Triggering-Synthetic-Data

.PHONY: install build build-csharp test test-ts test-py test-csharp test-integration serve check clean

install:
	cd typescript && bun install --frozen-lockfile
	cd csharp && dotnet restore OrderKit.sln
	cd python && python -m pip install pytest==9.1.1

build: build-csharp
	cd typescript && bash "$(TOOLS)/typescript/run_tsc.sh"

build-csharp:
	cd csharp && dotnet build OrderKit.sln -c Release --no-restore

# test = TypeScript suite + C# suite + the TS -> C# integration tests.
test: test-ts test-py test-csharp test-integration

test-ts:
	cd typescript && bash "$(TOOLS)/mocha/run_mocha.sh"

test-py:
	cd python && python -m pytest

test-csharp:
	cd csharp && dotnet test OrderKit.sln -c Release --no-build

test-integration:
	node --experimental-strip-types --test integration/ts-to-csharp.test.ts
	python -m unittest integration.test_python_to_csharp

serve:
	cd csharp && dotnet run --no-build -c Release --project src/OrderKit.csproj --urls http://127.0.0.1:$(PORT)

check:
	cd typescript && node_modules/.bin/ts-node "$(TOOLS)/tool_integration.ts" --verify

clean:
	rm -rf typescript/dist typescript/reports csharp/src/bin csharp/src/obj csharp/tests/OrderKit.Tests/bin csharp/tests/OrderKit.Tests/obj
