def split_bbox(bbox):
    """
    Divide un bounding box en cuatro cuadrantes.
    """

    west = bbox["west"]
    east = bbox["east"]
    south = bbox["south"]
    north = bbox["north"]

    mid_lon = (west + east) / 2
    mid_lat = (south + north) / 2

    return [

        {
            "name": bbox["name"] + "_NW",
            "west": west,
            "south": mid_lat,
            "east": mid_lon,
            "north": north
        },

        {
            "name": bbox["name"] + "_NE",
            "west": mid_lon,
            "south": mid_lat,
            "east": east,
            "north": north
        },

        {
            "name": bbox["name"] + "_SW",
            "west": west,
            "south": south,
            "east": mid_lon,
            "north": mid_lat
        },

        {
            "name": bbox["name"] + "_SE",
            "west": mid_lon,
            "south": south,
            "east": east,
            "north": mid_lat
        }

    ]

def bbox_area(bbox):

    width = bbox["east"] - bbox["west"]

    height = bbox["north"] - bbox["south"]

    return width * height