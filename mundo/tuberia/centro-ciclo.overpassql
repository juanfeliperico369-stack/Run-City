[out:json][timeout:45];
(
 way["highway"="cycleway"](6.2395,-75.5805,6.2605,-75.5595);
 way["highway"]["cycleway"~"^(lane|track|opposite_lane|opposite_track|shared_lane)$"](6.2395,-75.5805,6.2605,-75.5595);
 way["highway"]["cycleway:left"~"^(lane|track|opposite_lane|opposite_track|shared_lane)$"](6.2395,-75.5805,6.2605,-75.5595);
 way["highway"]["cycleway:right"~"^(lane|track|opposite_lane|opposite_track|shared_lane)$"](6.2395,-75.5805,6.2605,-75.5595);
 way["highway"]["cycleway:both"~"^(lane|track|opposite_lane|opposite_track|shared_lane)$"](6.2395,-75.5805,6.2605,-75.5595);
 way["highway"~"^(path|footway)$"]["bicycle"="designated"](6.2395,-75.5805,6.2605,-75.5595);
);
out geom;
