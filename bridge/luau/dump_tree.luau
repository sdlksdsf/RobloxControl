-- dump_tree.luau — dump the game tree (Edit datamodel), depth-limited.
-- Run via: POST /luau { code: <this file>, datamodel_type: "Edit" }
local MAX_DEPTH = 3
local MAX_LINES = 400
local lines = {}
local function walk(inst, depth)
  if #lines >= MAX_LINES then return end
  table.insert(lines, string.rep("  ", depth) .. inst.ClassName .. " " .. inst.Name)
  if depth >= MAX_DEPTH then return end
  for _, child in inst:GetChildren() do
    walk(child, depth + 1)
    if #lines >= MAX_LINES then return end
  end
end
for _, top in game:GetChildren() do
  walk(top, 0)
  if #lines >= MAX_LINES then break end
end
return table.concat(lines, "\n")
