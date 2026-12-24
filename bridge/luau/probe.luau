-- probe.luau — quick health probe for the bridge.
-- Run via: POST /luau { code: <this file>, datamodel_type: "Edit" }
-- Returns a one-line summary string (execute_luau returns text).
local out = {}
table.insert(out, "PlaceId=" .. tostring(game.PlaceId))
table.insert(out, "GameName=" .. tostring(game.Name))
table.insert(out, "CreatorId=" .. tostring(game.CreatorId))
local wsCount = 0
for _ in workspace:GetChildren() do wsCount += 1 end
table.insert(out, "WorkspaceChildren=" .. tostring(wsCount))
local playerCount = 0
for _ in game:GetService("Players"):GetPlayers() do playerCount += 1 end
table.insert(out, "Players=" .. tostring(playerCount))
table.insert(out, "IsStudio=" .. tostring(game:GetService("RunService"):IsStudio()))
return table.concat(out, " | ")
