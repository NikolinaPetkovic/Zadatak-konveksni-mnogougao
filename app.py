from flask import Flask, render_template, request

app = Flask(__name__)

def cross(a, b, p):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])

def point_in_convex_polygon(vertices, p):
    n = len(vertices)
    if n < 3:
        return "SPOLJA"

    sign = 0
    for i in range(n):
        a = vertices[i]
        b = vertices[(i + 1) % n]
        c = cross(a, b, p)

        if c == 0:
            min_x, max_x = min(a[0], b[0]), max(a[0], b[0])
            min_y, max_y = min(a[1], b[1]), max(a[1], b[1])
            if min_x <= p[0] <= max_x and min_y <= p[1] <= max_y:
                return "NA IVICI"

        if c != 0:
            if sign == 0:
                sign = 1 if c > 0 else -1
            elif (c > 0 and sign < 0) or (c < 0 and sign > 0):
                return "SPOLJA"

    return "UNUTRA"

def parse_vertices(text):
    vertices = []
    for line in text.strip().splitlines():
        if not line.strip():
            continue
        x_str, y_str = line.split()
        vertices.append((float(x_str), float(y_str)))
    return vertices

@app.route("/", methods=["GET", "POST"])
def index():
    result = None
    vertices = []
    point = None
    error = None
    n = None

    if request.method == "POST":
        try:
            n = int(request.form.get("n"))
            vertices_text = request.form.get("vertices", "")
            px = float(request.form.get("px"))
            py = float(request.form.get("py"))
            vertices = parse_vertices(vertices_text)

            if len(vertices) != n:
                error = f"Broj unijetih tjemena mora biti tačno {n}. Trenutno je: {len(vertices)}."
            else:
                point = (px, py)
                result = point_in_convex_polygon(vertices, point)
        except Exception:
            error = "Neispravan unos. Provjeri format."

    return render_template(
        "index.html",
        result=result,
        vertices=vertices,
        point=point,
        error=error,
        n=n
    )

if __name__ == "__main__":
    app.run(debug=True)