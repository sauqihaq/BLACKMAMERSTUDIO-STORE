-- LicenseChecker.lua
-- Taro di ServerScriptService (SERVER SIDE ONLY, jangan taro di client!)
-- Ganti YOUR-SITE.netlify.app dan SECRET sesuai punya lo.

local HttpService = game:GetService("HttpService")

local LICENSE_ENDPOINT = "https://YOUR-SITE.netlify.app/.netlify/functions/validate-license"
local ROBLOX_API_SECRET = "PASTE_SECRET_YANG_SAMA_DENGAN_ENV_NETLIFY"

local LicenseChecker = {}

-- Return: true/false, dan reason kalau gagal
function LicenseChecker.Validate(licenseKey: string, productId: string)
	local payload = {
		key = licenseKey,
		product_id = productId,
		place_id = game.PlaceId,
		game_id = game.JobId,
	}

	local success, response = pcall(function()
		return HttpService:RequestAsync({
			Url = LICENSE_ENDPOINT,
			Method = "POST",
			Headers = {
				["Content-Type"] = "application/json",
				["x-roblox-secret"] = ROBLOX_API_SECRET,
			},
			Body = HttpService:JSONEncode(payload),
		})
	end)

	if not success then
		warn("[LicenseChecker] Request gagal:", response)
		return false, "request_failed"
	end

	local ok, decoded = pcall(function()
		return HttpService:JSONDecode(response.Body)
	end)

	if not ok then
		return false, "invalid_response"
	end

	if decoded.valid then
		return true, nil
	else
		return false, decoded.reason or "unknown"
	end
end

return LicenseChecker

--[[
CONTOH PEMAKAIAN di script lain:

local LicenseChecker = require(path.to.LicenseChecker)

local valid, reason = LicenseChecker.Validate("BMS-XXXX-XXXX-XXXX", "produk-id-123")

if valid then
	print("License OK, jalankan fitur")
else
	warn("License invalid:", reason)
	-- disable script / stop fitur di sini
end
]]
