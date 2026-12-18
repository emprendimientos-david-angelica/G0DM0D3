import os
import socket
import logging
from urllib.parse import unquote

# Configuración de logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# Configuración del servidor
HOST, PORT = '127.0.0.1', 9000

# Manejo de errores y validación de rutas
def validate_path(path):
    # Evitar directorios superiores (..) y directorios ocultos (.)
    if '..' in path or path.startswith('/.'):
        return False
    # Limpiar path
    path = path.lstrip('/')
    # Verificar que sea un archivo existente
    if not os.path.isfile(path):
        return False
    return True

# Función para servir archivos
def handle_connection(conn, addr):
    try:
        data = conn.recv(1024)
        if not data:
            return
        request = data.decode('utf-8')
        logging.info(f'Request from {addr}: {request.split(chr(10))[0]}')

        # Extraer el path de la URL
        path = request.split(' ')[1]
        path = unquote(path)
        
        # Manejar raíz
        if path == '/':
            path = 'calculator.html'
        else:
            path = path.lstrip('/')

        # Validar la ruta
        if not validate_path(path):
            response = 'HTTP/1.1 404 Not Found\r\nContent-Type: text/html\r\nContent-Length: 13\r\n\r\n404 Not Found'
            conn.sendall(response.encode('utf-8'))
            logging.warning(f'File not found: {path}')
            return

        # Servir el archivo
        with open(path, 'rb') as file:
            content = file.read()
            response = f'HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nContent-Length: {len(content)}\r\nConnection: close\r\n\r\n'
            conn.sendall(response.encode('utf-8') + content)
            logging.info(f'Served {path} ({len(content)} bytes)')

    except Exception as e:
        logging.error(f'Error handling connection from {addr}: {e}')
        response = 'HTTP/1.1 500 Internal Server Error\r\nContent-Length: 21\r\n\r\n500 Internal Error'
        try:
            conn.sendall(response.encode('utf-8'))
        except:
            pass

    finally:
        try:
            conn.close()
        except:
            pass

def main():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server:
        server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        server.bind((HOST, PORT))
        server.listen(1)
        logging.info(f'🚀 Server escuchando en http://{HOST}:{PORT}')
        logging.info(f'Abre http://localhost:9000/calculator.html en tu navegador')

        # Manejar conexiones entrantes
        try:
            while True:
                conn, addr = server.accept()
                try:
                    handle_connection(conn, addr)
                except Exception as e:
                    logging.error(f'Error en conexión desde {addr}: {e}')
        except KeyboardInterrupt:
            logging.info('Servidor detenido por el usuario')

if __name__ == '__main__':
    main()
