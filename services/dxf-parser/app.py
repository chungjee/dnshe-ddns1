"""
DXF 解析服务 - Flask API
用于解析 DXF 文件并提取建筑元素（墙体、门窗、房间等）
"""

import os
import json
import uuid
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

try:
    import ezdxf
    from ezdxf import RenderContext
    from ezdxf.addons import odafc
except ImportError:
    ezdxf = None
    RenderContext = None
    odafc = None

from typing import Dict, List, Any, Optional
from datetime import datetime

app = Flask(__name__)
CORS(app)

# 配置
UPLOAD_FOLDER = os.environ.get("UPLOAD_PATH", "./uploads/dxf_files")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 50 * 1024 * 1024  # 50MB


def parse_dxf_file(file_path: str) -> Dict[str, Any]:
    """
    解析 DXF 文件，提取图层、实体等信息
    """
    try:
        # 读取 DXF 文件
        doc = ezdxf.readfile(file_path)
        modelspace = doc.modelspace()

        result = {
            "success": True,
            "file_info": {
                "dxf_version": doc.dxfversion,
                "units": doc.units if hasattr(doc, "units") else "mm",
            },
            "layers": [],
            "elements": {
                "walls": [],
                "doors": [],
                "windows": [],
                "rooms": [],
                "annotations": [],
                "other": [],
            },
            "blocks": [],
        }

        # 提取图层信息
        for layer in doc.layers:
            result["layers"].append(
                {
                    "name": layer.dxf.name,
                    "color": layer.dxf.color if hasattr(layer.dxf, "color") else None,
                    "linetype": layer.dxf.linetype
                    if hasattr(layer.dxf, "linetype")
                    else None,
                }
            )

        # 提取实体
        for entity in modelspace:
            entity_data = extract_entity_data(entity)
            if entity_data:
                category = categorize_entity(entity_data, result["layers"])
                result["elements"][category].append(entity_data)

        # 提取块定义
        for block in doc.blocks:
            result["blocks"].append(
                {
                    "name": block.name,
                    "base_point": list(block.base_point)
                    if block.base_point
                    else [0, 0, 0],
                }
            )

        return result

    except Exception as e:
        return {"success": False, "error": str(e), "error_type": type(e).__name__}


def extract_entity_data(entity) -> Dict[str, Any]:
    """
    提取实体数据
    """
    entity_type = entity.dxftype()
    data = {
        "type": entity_type,
        "layer": entity.dxf.layer if hasattr(entity.dxf, "layer") else "0",
        "properties": {},
    }

    try:
        if entity_type == "LINE":
            data["coordinates"] = {
                "start": list(entity.dxf.start),
                "end": list(entity.dxf.end),
            }
            data["properties"]["length"] = entity.dxf.start.distance_to(entity.dxf.end)

        elif entity_type == "POLYLINE" or entity_type == "LWPOLYLINE":
            points = [
                list(vertex.dxf.location)
                if hasattr(vertex.dxf, "location")
                else [vertex.dxf.x, vertex.dxf.y, 0]
                for vertex in entity
            ]
            data["coordinates"] = {"points": points}
            data["properties"]["closed"] = (
                entity.closed if hasattr(entity, "closed") else False
            )

        elif entity_type == "CIRCLE":
            data["coordinates"] = {
                "center": list(entity.dxf.center),
                "radius": entity.dxf.radius,
            }

        elif entity_type == "ARC":
            data["coordinates"] = {
                "center": list(entity.dxf.center),
                "radius": entity.dxf.radius,
                "start_angle": entity.dxf.start_angle,
                "end_angle": entity.dxf.end_angle,
            }

        elif entity_type == "RECTANGLE":
            data["coordinates"] = {
                "corner1": list(entity.dxf.corner1),
                "corner2": list(entity.dxf.corner2),
            }

        elif entity_type == "INSERT":
            data["coordinates"] = {
                "insert": list(entity.dxf.insert),
                "scale": (entity.dxf.xscale, entity.dxf.yscale, entity.dxf.zscale),
                "rotation": entity.dxf.rotation
                if hasattr(entity.dxf, "rotation")
                else 0,
            }
            data["properties"]["block_name"] = entity.dxf.name

        elif entity_type == "TEXT" or entity_type == "MTEXT":
            data["coordinates"] = {
                "insert": list(entity.dxf.insert)
                if hasattr(entity.dxf, "insert")
                else [0, 0, 0]
            }
            data["properties"]["text"] = (
                entity.dxf.text if hasattr(entity.dxf, "text") else ""
            )
            data["properties"]["height"] = (
                entity.dxf.height if hasattr(entity.dxf, "height") else 2.5
            )

        elif entity_type == "SOLID":
            data["coordinates"] = {
                "points": [
                    list(entity.dxf[i]) for i in range(4) if hasattr(entity.dxf, str(i))
                ]
            }

        else:
            data["coordinates"] = {}

    except Exception as e:
        data["error"] = str(e)

    return data


def categorize_entity(entity_data: Dict, layers: List[Dict]) -> str:
    """
    根据图层名称和实体类型分类元素
    """
    layer_name = entity_data.get("layer", "").upper()
    entity_type = entity_data.get("type", "")

    # 墙体判断
    if any(kw in layer_name for kw in ["WALL", "墙体", "QIAN", "A-WALL"]):
        return "walls"

    # 门判断
    if any(kw in layer_name for kw in ["DOOR", "门", "MEN", "A-DOOR"]):
        return "doors"

    # 窗判断
    if any(kw in layer_name for kw in ["WINDOW", "窗", "CHUANG", "A-WIND"]):
        return "windows"

    # 房间判断
    if any(kw in layer_name for kw in ["ROOM", "房间", "FANG", "A-ROOM", "AREA"]):
        return "rooms"

    # 标注判断
    if any(kw in layer_name for kw in ["TEXT", "DIM", "标注", "ANNO", "A-ANNO"]):
        return "annotations"

    # 根据实体类型判断
    if entity_type == "INSERT":
        block_name = entity_data.get("properties", {}).get("block_name", "").upper()
        if any(kw in block_name for kw in ["DOOR", "门"]):
            return "doors"
        if any(kw in block_name for kw in ["WINDOW", "窗"]):
            return "windows"

    return "other"


@app.route("/health", methods=["GET"])
def health_check():
    """健康检查"""
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})


@app.route("/parse", methods=["POST"])
def parse_dxf():
    """
    解析 DXF 文件
    """
    if "file" not in request.files:
        return jsonify({"success": False, "error": "No file provided"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"success": False, "error": "No file selected"}), 400

    if not file.filename.lower().endswith((".dxf", ".DXF")):
        return jsonify(
            {"success": False, "error": "Invalid file type. Only DXF files are allowed"}
        ), 400

    # 生成唯一文件名
    file_id = str(uuid.uuid4())
    filename = f"{file_id}_{file.filename}"
    file_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)

    try:
        # 保存文件
        file.save(file_path)

        # 解析 DXF
        result = parse_dxf_file(file_path)

        # 添加文件信息
        result["file_id"] = file_id
        result["filename"] = file.filename
        result["stored_filename"] = filename
        result["file_path"] = file_path

        return jsonify(result)

    except Exception as e:
        return jsonify({"success": False, "error": str(e), "file_id": file_id}), 500


@app.route("/parse-by-path", methods=["POST"])
def parse_dxf_by_path():
    """
    根据文件路径解析 DXF（用于已上传的文件）
    """
    data = request.get_json()
    file_path = data.get("file_path")

    if not file_path:
        return jsonify({"success": False, "error": "file_path is required"}), 400

    if not os.path.exists(file_path):
        return jsonify({"success": False, "error": "File not found"}), 404

    result = parse_dxf_file(file_path)
    result["file_path"] = file_path

    return jsonify(result)


@app.route("/upload", methods=["POST"])
def upload_file():
    """
    上传 DXF 文件
    """
    if "file" not in request.files:
        return jsonify({"success": False, "error": "No file provided"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"success": False, "error": "No file selected"}), 400

    # 生成唯一文件名
    file_id = str(uuid.uuid4())
    if file.filename:
        ext = (
            os.path.splitext(file.filename)[1]
            if os.path.splitext(file.filename)[1]
            else ".dxf"
        )
        filename = f"{file_id}{ext}"
    else:
        filename = f"{file_id}.dxf"
    file_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)

    file.save(file_path)

    return jsonify(
        {
            "success": True,
            "file_id": file_id,
            "filename": file.filename,
            "stored_filename": filename,
            "file_path": file_path,
        }
    )


@app.route("/files/<file_id>", methods=["GET"])
def get_file_info(file_id):
    """
    获取文件信息
    """
    # 查找文件
    for filename in os.listdir(app.config["UPLOAD_FOLDER"]):
        if filename.startswith(file_id):
            file_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
            return jsonify(
                {
                    "success": True,
                    "file_id": file_id,
                    "filename": filename,
                    "file_path": file_path,
                    "size": os.path.getsize(file_path),
                }
            )

    return jsonify({"success": False, "error": "File not found"}), 404


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
