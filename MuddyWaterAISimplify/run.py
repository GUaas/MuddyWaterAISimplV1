# 应用启动文件
from app import create_app

# 创建应用实例
app = create_app()

if __name__ == '__main__':
    print("[Server] 正在启动服务...")
    app.run(host='0.0.0.0', port=5000, debug=False)
