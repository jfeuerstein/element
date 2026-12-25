"""Heads that follow a model sheet. Everything here is measured on the drawing (millimetres at the size of the head, chin at 0, looking from in front and from
the side; the ink lies outside of that) and head.py brings the finished head to it: `front` is half the width of the face at a height, `line` the profile, how far ahead of the axis
of the head it lies. Whoever has no entry is shaped by `own` in cast.ts alone."""
MOULD = dict(
    dao=dict(
        # long and narrow: cheeks almost upright down to the mouth, there the corner of the jaw, then one straight slant to a flat chin
        front=((1.9, 8.4), (4.4, 13.8), (8.6, 20.5), (12.7, 25.5), (16.9, 31.0), (21.1, 36.2), (25.3, 40.2), (29.5, 43.4), (37.8, 47.2), (46.2, 50.6), (54.5, 53.5), (62.9, 55.6), (71.3, 57.7), (79.6, 58.5), (94.3, 58.9), (110., 58.4), (125., 58.4), (140., 58.0), (155., 55.0), (170., 47.5), (184., 34.0)),
        line=((.2, 60.5), (3.0, 69.5), (9.2, 73.3), (16., 73.5), (23.7, 73.3), (29.7, 78.8), (35.2, 77.6), (40.8, 82.7), (47., 81.2), (51.4, 81.0), (61.7, 95.1), (70., 91.6), (80., 86.9), (88., 81.9), (96.3, 78.0), (103., 79.2), (110.8, 81.0), (120., 80.2), (131., 77.6), (142., 74.2), (150.5, 69.5), (155., 66.0)),
        # the far side of a face turned 20 degrees away: how far out it stands from the middle of the picture
        turn=(20, ((5.2, 20.9), (11.9, 28.0), (20.3, 34.3), (28.6, 40.1), (37.0, 43.9), (45.3, 46.8), (53.7, 50.2), (62.1, 53.4), (70.4, 55.2), (78.8, 55.2), (87.2, 54.3), (95.5, 53.5), (103.9, 54.8), (112.2, 55.6))),
        # and the back of the skull, seven millimetres inside the hair
        back=((70., -68.0), (85., -77.0), (103., -83.0), (120., -84.5), (137., -80.5), (152., -75.0), (161., -70.0), (170., -62.5), (180., -52.0), (188., -41.0)),
        # seen in both views: the corner of the mouth, the corner of the eye, the wing of the nose
        spots=((24.7, 36.0, 57.9), (12.5, 36.0, 73.0), (43.8, 95.0, 47.7), (14.2, 58.0, 69.5), (50.6, 98.5, 40.8)),
        ear=(-24.5, 78.3, 49.5, 9.0), neck=36.8))
