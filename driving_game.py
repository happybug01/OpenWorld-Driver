#!/usr/bin/env python3
"""OpenWorld Driver - version terminal (curses).

Monde ouvert 2D vu du dessus : grande ville a quartiers specialises,
periphererique, autoroutes, banlieue, campagne, port et mer.
Récupère les colis (*) puis livre-les a la balise (!) pour marquer des points.

Controles : Z/ fleche haut = accelerer, S/bas = freiner, Q/G ou fleches = tourner,
Espace = frein a main, P = pause, R = reinitialiser, X = quitter, Entree = demarrer.
Lancer le test interne : python3 driving_game.py --selftest
"""

import math
import random
import sys
import time

W, H = 200, 120
SEA_Y = 100
GRASS, WATER, SAND, ROAD, FIELD, CITY = 0, 1, 2, 3, 4, 5
TAU = math.pi * 2

_rng = random.Random(20240613)


def _zone_tests():
    return [
        ('sea', 'La mer', lambda x, y: y >= SEA_Y),
        ('port', 'Le port', lambda x, y: 65 <= x <= 85 and 76 <= y <= 84),
        ('stade', 'Le stade', lambda x, y: 86 <= x <= 95 and 76 <= y <= 84),
        ('parc', 'Le parc', lambda x, y: 56 <= x <= 64 and 46 <= y <= 54),
        ('centre', 'Centre-ville', lambda x, y: 65 <= x <= 85 and 55 <= y <= 75),
        ('marche', 'Quartier commerçant', lambda x, y: 65 <= x <= 85 and 46 <= y <= 54),
        ('resid', 'Quartier résidentiel', lambda x, y: 56 <= x <= 64 and 55 <= y <= 84),
        ('indus', 'Quartier industriel', lambda x, y: 86 <= x <= 95 and 46 <= y <= 75),
        ('city', 'La ville', lambda x, y: 55 <= x <= 95 and 45 <= y <= 85),
        ('sub', 'La banlieue', lambda x, y: 35 <= x <= 115 and 35 <= y <= 95),
        ('camp', 'La campagne', lambda x, y: True),
    ]


ZONES = _zone_tests()
ZONE_POINTS = {
    'centre': (75, 65), 'marche': (75, 50), 'resid': (60, 70), 'indus': (90, 60),
    'port': (75, 80), 'parc': (60, 50), 'stade': (90, 80),
    'city': (60, 82), 'sub': (75, 40), 'camp': (20, 20),
}

tiles = bytearray(W * H)
solid = bytearray(W * H)
buildings = []


def in_b(x, y):
    return 0 <= x < W and 0 <= y < H


def idx(x, y):
    return y * W + x


def zone_at(tx, ty):
    if not in_b(tx, ty):
        return ZONES[0]
    for z in ZONES:
        if z[2](tx, ty):
            return z
    return ZONES[-1]


def tile_at(x, y):
    return tiles[idx(x, y)] if in_b(x, y) else WATER


def is_road(x, y):
    return tile_at(x, y) == ROAD


def set_tile(x, y, t):
    if in_b(x, y):
        tiles[idx(x, y)] = t


def nearest_road(tx, ty):
    for r in range(16):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r:
                    continue
                if is_road(tx + dx, ty + dy):
                    return (tx + dx, ty + dy)
    return (tx, ty)


def add_solid(tx, ty, kind):
    if not in_b(tx, ty):
        return
    t = tiles[idx(tx, ty)]
    if t == ROAD or t == WATER:
        return
    buildings.append((tx, ty, kind))
    solid[idx(tx, ty)] = 1


def gen_world():
    for y in range(H):
        for x in range(W):
            z = zone_at(x, y)[0]
            if z == 'sea':
                t = WATER
            elif y >= SEA_Y - 4:
                t = SAND
            elif z == 'city':
                t = CITY
            else:
                t = GRASS
            tiles[idx(x, y)] = t

    for i in range(36):
        fx = 2 + _rng.randrange(W - 12)
        fy = 2 + _rng.randrange(SEA_Y - 10)
        fw = 4 + _rng.randrange(9)
        fh = 3 + _rng.randrange(6)
        for y in range(fy, min(fy + fh, SEA_Y - 4)):
            for x in range(fx, min(fx + fw, W)):
                if tiles[idx(x, y)] == GRASS:
                    tiles[idx(x, y)] = FIELD

    for y in range(0, SEA_Y - 2):
        set_tile(74, y, ROAD)
        set_tile(75, y, ROAD)
    for x in range(W):
        set_tile(x, 64, ROAD)
        set_tile(x, 65, ROAD)

    for y in range(43, 88):
        set_tile(53, y, ROAD); set_tile(54, y, ROAD)
        set_tile(96, y, ROAD); set_tile(97, y, ROAD)
    for x in range(53, 98):
        set_tile(x, 43, ROAD); set_tile(x, 44, ROAD)
        set_tile(x, 86, ROAD); set_tile(x, 87, ROAD)

    for x in range(W):
        set_tile(x, 94, ROAD)
        set_tile(x, 95, ROAD)

    for x in range(58, 94, 5):
        for y in range(45, 86):
            set_tile(x, y, ROAD)
    for y in range(48, 84, 5):
        for x in range(55, 96):
            set_tile(x, y, ROAD)

    for x in (40, 45, 50, 100, 105, 110):
        for y in range(35, 96):
            if zone_at(x, y)[0] == 'sub':
                set_tile(x, y, ROAD)
    for y in (40, 45, 50, 80, 90):
        for x in range(35, 116):
            if zone_at(x, y)[0] == 'sub':
                set_tile(x, y, ROAD)

    for x in (12, 25, 150, 175):
        for y in range(0, SEA_Y - 2):
            set_tile(x, y, ROAD)
    for y in (15, 30, 90):
        for x in range(W):
            set_tile(x, y, ROAD)

    for y in range(45, 86):
        for x in range(55, 96):
            if tile_at(x, y) == ROAD:
                continue
            z = zone_at(x, y)[0]
            if z == 'parc':
                if _rng.random() < 0.45:
                    add_solid(x, y, 'tree')
                continue
            if z == 'stade':
                edge = 88 <= x <= 93 and 78 <= y <= 83 and (x in (88, 93) or y in (78, 83))
                if edge:
                    add_solid(x, y, 'stand')
                elif 89 <= x <= 92 and 79 <= y <= 82:
                    add_solid(x, y, 'pitch')
                continue
            r = _rng.random()
            if z == 'centre':
                if r < 0.9:
                    add_solid(x, y, 'tower')
            elif z == 'marche':
                if r < 0.85:
                    add_solid(x, y, 'shop')
            elif z == 'resid':
                if r < 0.5:
                    add_solid(x, y, 'house')
                elif r < 0.85:
                    add_solid(x, y, 'tree')
            elif z == 'indus':
                if r < 0.8:
                    add_solid(x, y, 'warehouse')
            elif z == 'port':
                if r < 0.55:
                    add_solid(x, y, 'container')
                elif r < 0.85:
                    add_solid(x, y, 'warehouse')
            else:
                if r < 0.7:
                    add_solid(x, y, 'block')

    for y in range(35, 96):
        for x in range(35, 116):
            if zone_at(x, y)[0] != 'sub':
                continue
            t = tile_at(x, y)
            if t == ROAD or t == FIELD:
                continue
            r = _rng.random()
            if r < 0.10:
                add_solid(x, y, 'house')
            elif r < 0.17:
                add_solid(x, y, 'tree')

    for i in range(110):
        cx = _rng.randrange(W)
        cy = _rng.randrange(SEA_Y - 4)
        z = zone_at(cx, cy)[0]
        if z in ('city', 'sub'):
            continue
        n = 4 + _rng.randrange(10)
        for _ in range(n):
            x = cx + _rng.randrange(7) - 3
            y = cy + _rng.randrange(7) - 3
            if in_b(x, y) and tiles[idx(x, y)] == GRASS:
                add_solid(x, y, 'tree')

    for fx, fy in [(12, 15), (25, 30), (150, 15), (175, 30), (12, 90), (150, 90)]:
        for y in range(fy - 2, min(fy + 4, SEA_Y - 4)):
            for x in range(fx - 3, fx + 5):
                if in_b(x, y) and tiles[idx(x, y)] == GRASS:
                    tiles[idx(x, y)] = FIELD
        add_solid(fx + 1, fy - 1, 'house')
        add_solid(fx + 2, fy + 1, 'barn')
        if _rng.random() < 0.7:
            add_solid(fx - 1, fy + 1, 'tree')


colis = []


def gen_colis():
    wanted = ['centre', 'marche', 'resid', 'indus', 'port', 'parc', 'stade',
              'sub', 'sub', 'camp', 'camp', 'camp', 'camp']
    for zid in wanted:
        px, py = ZONE_POINTS[zid]
        rx, ry = nearest_road(px + _rng.randrange(8) - 4, py + _rng.randrange(8) - 4)
        colis.append({'x': rx + 0.5, 'y': ry + 0.5, 'taken': False})
    guard = 0
    while len(colis) < 18 and guard < 20000:
        guard += 1
        x = 1 + _rng.randrange(W - 2)
        y = 1 + _rng.randrange(SEA_Y - 4)
        if not is_road(x, y):
            continue
        if all((c['x'] - x - 0.5) ** 2 + (c['y'] - y - 0.5) ** 2 > 36 for c in colis):
            colis.append({'x': x + 0.5, 'y': y + 0.5, 'taken': False})


player = {'x': 0.0, 'y': 0.0, 'angle': 0.0, 'vx': 0.0, 'vy': 0.0, 'r': 0.35, 'vF': 0.0}
SPAWN = (75, 62)
traffic = []
mission = None
score = 0
deliveries = 0
best = 0
last_zone = ('camp', 'La campagne', None)
banner_until = 0.0
banner_text = ''
sim_time = 0.0


def reset_player():
    player['x'] = SPAWN[0] + 0.5
    player['y'] = SPAWN[1] + 0.5
    player['angle'] = -math.pi / 2
    player['vx'] = player['vy'] = player['vF'] = 0.0


def spawn_traffic(n):
    spots = []
    guard = 0
    while len(spots) < n and guard < 40000:
        guard += 1
        x = 1 + _rng.randrange(W - 2)
        y = 1 + _rng.randrange(SEA_Y - 4)
        if not is_road(x, y):
            continue
        if (x - SPAWN[0]) ** 2 + (y - SPAWN[1]) ** 2 < 900:
            continue
        if all((s[0] - x) ** 2 + (s[1] - y) ** 2 > 225 for s in spots):
            spots.append((x, y))
    for s in spots:
        traffic.append({
            'x': s[0] + 0.5, 'y': s[1] + 0.5,
            'angle': _rng.random() * TAU, 'speed': 5.0 + _rng.random() * 3.0,
            'wp': [], 'from': None,
        })


def choose_next(c):
    tx = int(player_tile(c['x']))
    ty = int(player_tile(c['y']))
    dirs = [(1, 0, 0.0), (-1, 0, math.pi), (0, 1, math.pi / 2), (0, -1, -math.pi / 2)]
    opts = [d for d in dirs if is_road(tx + d[0], ty + d[1])]
    if not opts:
        c['wp'] = [(tx + 0.5, ty + 0.5)]
        return
    if c['from']:
        fwd = [o for o in opts if (tx + o[0], ty + o[1]) != c['from']]
        if fwd:
            opts = fwd
    straight = [o for o in opts if abs(o[2] - c['angle']) < 0.01]
    p = straight[0] if straight and _rng.random() < 0.75 else _rng.choice(opts)
    c['from'] = (tx, ty)
    c['wp'] = [(tx + p[0] + 0.5, ty + p[1] + 0.5)]


def player_tile(v):
    return v


def new_mission():
    global mission
    avail = [c for c in colis if not c['taken']]
    if not avail:
        for c in colis:
            c['taken'] = False
        new_mission()
        return
    pickup = _rng.choice(avail)
    pz = zone_at(int(pickup['x']), int(pickup['y']))[0]
    zone_ids = [z for z in ZONE_POINTS if z != 'sea' and z != pz]
    zid = _rng.choice(zone_ids)
    px, py = ZONE_POINTS[zid]
    rx, ry = nearest_road(px + _rng.randrange(10) - 5, py + _rng.randrange(10) - 5)
    mission = {
        'pickup': pickup,
        'dest': {'x': rx + 0.5, 'y': ry + 0.5, 'zone': zone_at(rx, ry)[1]},
        'active': False,
    }


def tile_blocking(tx, ty):
    if not in_b(tx, ty):
        return True
    return tiles[idx(tx, ty)] == WATER or solid[idx(tx, ty)] == 1


def collide():
    global sim_time
    r = player['r']
    for _ in range(2):
        tx0 = int((player['x'] - r) // 1)
        tx1 = int((player['x'] + r) // 1)
        ty0 = int((player['y'] - r) // 1)
        ty1 = int((player['y'] + r) // 1)
        for ty in range(ty0, ty1 + 1):
            for tx in range(tx0, tx1 + 1):
                if not tile_blocking(tx, ty):
                    continue
                cx = max(tx, min(player['x'], tx + 1))
                cy = max(ty, min(player['y'], ty + 1))
                dx = player['x'] - cx
                dy = player['y'] - cy
                d = math.hypot(dx, dy)
                if d >= r:
                    continue
                if d == 0:
                    dx, dy, d = 0.0, -1.0, 1.0
                nx, ny = dx / d, dy / d
                player['x'] += nx * (r - d)
                player['y'] += ny * (r - d)
                vn = player['vx'] * nx + player['vy'] * ny
                if vn < 0:
                    player['vx'] -= vn * nx
                    player['vy'] -= vn * ny
    player['x'] = max(r, min(W - r, player['x']))
    player['y'] = max(r, min(H - r, player['y']))


def step(dt, inp):
    global sim_time, score, deliveries, best, last_zone, banner_until, banner_text
    sim_time += dt
    tx = int(player['x'])
    ty = int(player['y'])
    on_road = is_road(tx, ty)
    terr = tile_at(tx, ty)

    cos = math.cos(player['angle'])
    sin = math.sin(player['angle'])
    rx, ry = -sin, cos
    vF = player['vx'] * cos + player['vy'] * sin
    vL = player['vx'] * rx + player['vy'] * ry

    if on_road:
        maxf = 16.0
    elif terr in (FIELD, SAND):
        maxf = 4.0
    else:
        maxf = 7.0
    maxr = 5.0
    if inp.get('up'):
        vF += 14.0 * dt
    if inp.get('down'):
        vF -= (26.0 if vF > 0.2 else 11.0) * dt
    vF = max(-maxr, min(maxf, vF))

    drag = 0.55 if on_road else (2.2 if terr in (FIELD, SAND) else 1.5)
    vF -= vF * drag * dt
    if inp.get('hand'):
        vF -= vF * 2.2 * dt
        vL -= vL * 6.0 * dt

    steer = (-1 if inp.get('left') else 0) + (1 if inp.get('right') else 0)
    player['angle'] += steer * 2.9 * dt * max(-1.0, min(1.0, vF / 4.0))

    c2 = math.cos(player['angle'])
    s2 = math.sin(player['angle'])
    r2x, r2y = -s2, c2
    vL -= vL * (2.2 if inp.get('hand') else 7.5) * dt

    player['vx'] = c2 * vF + r2x * vL
    player['vy'] = s2 * vF + r2y * vL
    player['vF'] = vF

    player['x'] += player['vx'] * dt
    player['y'] += player['vy'] * dt
    collide()

    for c in traffic:
        if not c['wp']:
            choose_next(c)
        wx, wy = c['wp'][0]
        dx, dy = wx - c['x'], wy - c['y']
        d = math.hypot(dx, dy)
        if d < 0.25:
            c['wp'].pop(0)
            choose_next(c)
            continue
        c['angle'] = math.atan2(dy, dx)
        c['x'] += math.cos(c['angle']) * c['speed'] * dt
        c['y'] += math.sin(c['angle']) * c['speed'] * dt
        pd = math.hypot(player['x'] - c['x'], player['y'] - c['y'])
        if pd < 0.8:
            nx = (player['x'] - c['x']) / (pd or 1.0)
            ny = (player['y'] - c['y']) / (pd or 1.0)
            player['x'] = c['x'] + nx * 0.8
            player['y'] = c['y'] + ny * 0.8
            vn = player['vx'] * nx + player['vy'] * ny
            if vn < 0:
                player['vx'] -= 1.6 * vn * nx
                player['vy'] -= 1.6 * vn * ny
            player['vx'] *= 0.5
            player['vy'] *= 0.5

    for c in colis:
        if c['taken']:
            continue
        if math.hypot(player['x'] - c['x'], player['y'] - c['y']) < 0.7:
            c['taken'] = True
            score += 1
            if mission and mission['pickup'] is c:
                mission['active'] = True

    if mission and mission['active']:
        d = mission['dest']
        if math.hypot(player['x'] - d['x'], player['y'] - d['y']) < 0.9:
            deliveries += 1
            score += 5
            best = max(best, score)
            new_mission()

    z = zone_at(int(player['x']), int(player['y']))
    if z[0] != last_zone[0]:
        last_zone = z
        banner_text = z[1]
        banner_until = sim_time + 2.6


def compass(dx, dy):
    if abs(dx) < 1 and abs(dy) < 1:
        return 'ici'
    ns = 'N' if dy < 0 else 'S'
    ew = 'E' if dx > 0 else 'O'
    return ns + ew if abs(dx) > 2 * abs(dy) or abs(dy) > 2 * abs(dx) else ns + '-' + ew


def selftest():
    gen_world()
    gen_colis()
    spawn_traffic(6)
    new_mission()
    reset_player()
    assert mission is not None
    assert len(colis) >= 14, len(colis)
    assert len(traffic) >= 4, len(traffic)

    x0, y0 = player['x'], player['y']
    inp = {'up': True}
    for i in range(600):
        step(1 / 30, inp if i % 2 == 0 else {'left': True, 'up': True})
    moved = math.hypot(player['x'] - x0, player['y'] - y0)
    assert moved > 5, moved
    assert 0 <= player['x'] <= W and 0 <= player['y'] <= H

    for i in range(600):
        step(1 / 30, {'up': i % 3 == 0, 'right': i % 5 == 0})
    assert 0 <= player['x'] <= W and 0 <= player['y'] <= H

    p = mission['pickup']
    player['x'], player['y'] = p['x'], p['y']
    player['vx'] = player['vy'] = 0.0
    step(1 / 30, {})
    assert score >= 1
    assert mission['active']

    d = mission['dest']
    player['x'], player['y'] = d['x'], d['y']
    player['vx'] = player['vy'] = 0.0
    step(1 / 30, {})
    assert deliveries >= 1
    assert mission is not None and not mission['active']

    assert zone_at(75, 65)[0] == 'centre'
    assert zone_at(10, 110)[0] == 'sea'
    assert zone_at(90, 60)[0] == 'indus'
    assert zone_at(75, 80)[0] == 'port'
    assert zone_at(20, 20)[0] == 'camp'
    print('SELFTEST OK  colis=%d traffic=%d score=%d deliveries=%d' % (
        len(colis), len(traffic), score, deliveries))


ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗']

KIND_CHAR = {
    'tree': 'T', 'tower': '█', 'shop': '█', 'house': '█', 'warehouse': '█',
    'container': '▣', 'stand': '█', 'pitch': '░', 'barn': '█', 'block': '█',
}


def run():
    import curses

    def main(stdscr):
        curses.curs_set(0)
        stdscr.nodelay(True)
        curses.start_color()
        try:
            curses.use_default_colors()
            bg = -1
        except Exception:
            bg = curses.COLOR_BLACK
        pairs = {
            'water': (curses.COLOR_BLUE, '~'),
            'sand': (curses.COLOR_YELLOW, '.'),
            'road': (curses.COLOR_WHITE, '#'),
            'field': (curses.COLOR_YELLOW, '"'),
            'grass': (curses.COLOR_GREEN, ','),
            'city': (curses.COLOR_WHITE, '·'),
            'colis': (curses.COLOR_YELLOW, '*'),
            'dest': (curses.COLOR_GREEN, '!'),
            'player': (curses.COLOR_RED, 'A'),
            'tower': (curses.COLOR_CYAN, '█'),
            'shop': (curses.COLOR_RED, '█'),
            'house': (curses.COLOR_MAGENTA, '█'),
            'warehouse': (curses.COLOR_WHITE, '█'),
            'container': (curses.COLOR_YELLOW, '▣'),
            'stand': (curses.COLOR_WHITE, '█'),
            'pitch': (curses.COLOR_GREEN, '░'),
            'barn': (curses.COLOR_RED, '█'),
            'block': (curses.COLOR_WHITE, '█'),
            'tree': (curses.COLOR_GREEN, 'T'),
            'car': (curses.COLOR_CYAN, 'o'),
        }
        attr = {}
        for i, (name, (color, _ch)) in enumerate(pairs.items(), start=1):
            curses.init_pair(i, color, bg)
            bold = curses.A_BOLD if name in ('road', 'colis', 'dest', 'player') else 0
            attr[name] = curses.color_pair(i) | bold

        gen_world()
        gen_colis()
        spawn_traffic(6)
        new_mission()
        reset_player()

        state = {'mode': 'title', 'paused': False}
        held = {}
        keymap = {
            ord('z'): 'up', ord('Z'): 'up',
            ord('s'): 'down', ord('S'): 'down',
            ord('q'): 'left', ord('Q'): 'left',
            ord('d'): 'right', ord('D'): 'right',
            32: 'hand',
            curses.KEY_UP: 'up', curses.KEY_DOWN: 'down',
            curses.KEY_LEFT: 'left', curses.KEY_RIGHT: 'right',
        }

        last = time.monotonic()
        while True:
            now = time.monotonic()
            dt = min(0.05, now - last)
            last = now

            while True:
                ch = stdscr.getch()
                if ch == -1:
                    break
                if ch in (ord('x'), ord('X'), 27):
                    return
                if ch in (10, 13, curses.KEY_ENTER):
                    if state['mode'] == 'title':
                        state['mode'] = 'playing'
                if ch == ord('p') or ch == ord('P'):
                    if state['mode'] == 'playing':
                        state['paused'] = not state['paused']
                if ch == ord('r') or ch == ord('R'):
                    if state['mode'] == 'playing':
                        reset_player()
                if ch in keymap and state['mode'] == 'playing':
                    held[keymap[ch]] = now + 0.18
            inp = {k: now < t for k, t in held.items()}

            if state['mode'] == 'playing' and not state['paused']:
                step(dt, inp)

            rows, cols = stdscr.getmaxyx()
            vh = max(5, rows - 1)
            vw = max(10, cols)
            cam_x = max(0, min(W - vw, int(player['x']) - vw // 2))
            cam_y = max(0, min(H - vh, int(player['y']) - vh // 2))

            hud = 'Zone: %-22s | %3d km/h | Colis: %d | Livraisons: %d | Record: %d' % (
                last_zone[1], abs(player['vF']) * 8, score, deliveries, best)
            if mission:
                if mission['active']:
                    d = mission['dest']
                    dist = math.hypot(d['x'] - player['x'], d['y'] - player['y']) * 48
                    hud += ' | LIVRAISON -> %s (%.0fm %s)' % (
                        d['zone'], dist, compass(d['x'] - player['x'], d['y'] - player['y']))
                else:
                    p = mission['pickup']
                    dist = math.hypot(p['x'] - player['x'], p['y'] - player['y']) * 48
                    hud += ' | colis * (%.0fm %s)' % (dist, compass(p['x'] - player['x'], p['y'] - player['y']))
            hud += ' | z/s/q/d ou fleches, espace=frein, p=pause, r=reset, x=quitter'
            if sim_time < banner_until:
                hud = '>>> %s <<<   ' % banner_text + hud
            try:
                stdscr.addnstr(0, 0, hud, cols - 1, attr['road'])
            except Exception:
                pass

            solid_here = {}
            for (bx, by, kind) in buildings:
                solid_here[(bx, by)] = kind

            for sy in range(vh):
                ty = cam_y + sy
                if ty >= H:
                    break
                run_ch = []
                run_attr = None
                line = []
                for sx in range(vw):
                    tx = cam_x + sx
                    if tx >= W:
                        break
                    t = tile_at(tx, ty)
                    kind = solid_here.get((tx, ty))
                    if kind:
                        name = kind
                    elif t == WATER:
                        name = 'water'
                    elif t == SAND:
                        name = 'sand'
                    elif t == ROAD:
                        name = 'road'
                    elif t == FIELD:
                        name = 'field'
                    elif t == CITY:
                        name = 'city'
                    else:
                        name = 'grass'
                    ch = pairs[name][1]
                    a = attr[name]
                    if run_attr is None or a != run_attr or not run_ch:
                        if run_ch:
                            line.append((run_attr, ''.join(run_ch)))
                        run_ch = [ch]
                        run_attr = a
                    else:
                        run_ch.append(ch)
                if run_ch:
                    line.append((run_attr, ''.join(run_ch)))
                xoff = 0
                for a, s in line:
                    try:
                        stdscr.addnstr(sy + 1, xoff, s, cols - 1 - xoff, a)
                    except Exception:
                        pass
                    xoff += len(s)

            def overlay(ox, oy, name):
                sx = int(ox) - cam_x
                sy = int(oy) - cam_y
                if 0 <= sx < vw and 0 <= sy < vh:
                    try:
                        stdscr.addnstr(sy + 1, sx, pairs[name][1], 1, attr[name])
                    except Exception:
                        pass

            for c in colis:
                if not c['taken']:
                    overlay(c['x'], c['y'], 'colis')
            if mission:
                if mission['active']:
                    d = mission['dest']
                    overlay(d['x'], d['y'], 'dest')
                else:
                    p = mission['pickup']
                    if not p['taken']:
                        overlay(p['x'], p['y'], 'colis')
            for c in traffic:
                overlay(c['x'], c['y'], 'car')
            ai = int(round((player['angle'] % TAU) / (math.pi / 4))) % 8
            overlay(player['x'], player['y'], 'player')
            sx = int(player['x']) - cam_x
            sy = int(player['y']) - cam_y
            if 0 <= sx < vw and 0 <= sy < vh:
                try:
                    stdscr.addnstr(sy + 1, sx, ARROWS[ai], 1, attr['player'])
                except Exception:
                    pass

            if state['mode'] == 'title':
                msg = [
                    '        OPENWORLD DRIVER (version terminal)',
                    '',
                    '  Grande ville a quartiers, peripherique, autoroutes,',
                    '  banlieue, campagne, port et mer.',
                    '',
                    '  z/s/q/d ou fleches : conduire   espace : frein a main',
                    '  p : pause   r : reinitialiser   x : quitter',
                    '',
                    '  Ramasse les colis * puis livre-les a la balise !',
                    '',
                    '  >>> Appuie sur ENTREE pour demarrer <<<',
                ]
                for i, m in enumerate(msg):
                    if i + 1 < rows:
                        try:
                            stdscr.addnstr(i + 1, max(0, (cols - len(m)) // 2), m, cols - 1, attr['road'])
                        except Exception:
                            pass
            elif state['paused']:
                try:
                    stdscr.addnstr(rows // 2, max(0, (cols - 10) // 2), '  PAUSE  ', 10, attr['dest'])
                except Exception:
                    pass

            stdscr.refresh()
            time.sleep(0.03)

    curses.wrapper(main)


if __name__ == '__main__':
    if '--selftest' in sys.argv:
        selftest()
    else:
        run()
