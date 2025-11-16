import pyodbc
from config import get_connection_string
from contextlib import contextmanager

@contextmanager
def get_db_connection():
    conn = pyodbc.connect(get_connection_string())
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()

def execute_query(query, params=None, fetch_one=False, fetch_all=True):
    with get_db_connection() as conn:
        cursor = conn.cursor()
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        
        if fetch_one:
            return cursor.fetchone()
        elif fetch_all:
            columns = [column[0] for column in cursor.description] if cursor.description else []
            return [dict(zip(columns, row)) for row in cursor.fetchall()]
        return None

def execute_stored_procedure(proc_name, params=None):
    with get_db_connection() as conn:
        cursor = conn.cursor()
        if params:
            placeholders = ', '.join(['?'] * len(params))
            cursor.execute(f"EXEC {proc_name} {placeholders}", params)
        else:
            cursor.execute(f"EXEC {proc_name}")
        
        try:
            columns = [column[0] for column in cursor.description]
            return [dict(zip(columns, row)) for row in cursor.fetchall()]
        except:
            return None
