-- playtest_probe.luau — check the RUNNING game during Play Solo.
-- Run via: POST /luau { code: <this file>, datamodel_type: "Server" }
-- (or "Client" for the client datamodel). Returns a summary string.
local Players = game:GetService("Players")
local out = {}
table.insert(out, "PlaceId=" .. tostring(game.PlaceId))
local players = Players:GetPlayers()
table.insert(out, "Players=" .. tostring(#players))
for _, p in players do
  local char = p.Character
  local root = char and char:FindFirstChild("HumanoidRootPart")
  local pos = root and tostring(root.Position) or "no-character"
  local hp = char and char:FindFirstChildOfClass("Humanoid") and tostring(char.Humanoid.Health) or "?"
  table.insert(out, p.Name .. " pos=" .. pos .. " hp=" .. hp)
end
-- Surface recent errors from LogService (last 20 entries).
local ok, logs = pcall(function()
  local entries = {}
  for _, e in game:GetService("LogService"):GetLogHistory() do
    table.insert(entries, tostring(e.messageType) .. ": " .. tostring(e.message))
  end
  return entries
end)
if ok and logs then
  table.insert(out, "LogEntries=" .. tostring(#logs))
  for i = math.max(1, #logs - 9), #logs do
    table.insert(out, "  " .. logs[i])
  end
end
return table.concat(out, "\n")
