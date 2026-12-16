-- A colour can be out for one zone only (e.g. no box filament left, but enough
-- for the lettering); list the zones where it is unavailable.
ALTER TABLE "Color" ADD COLUMN "unavailableSlots" "ColorZoneSlot"[] NOT NULL DEFAULT ARRAY[]::"ColorZoneSlot"[];
