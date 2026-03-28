"""
Mock in-memory database for testing without MongoDB
"""
from datetime import datetime

class MockCollection:
    def __init__(self):
        self.data = {}
        self.id_counter = 1

    async def insert_one(self, document):
        doc_id = str(self.id_counter)
        self.id_counter += 1
        self.data[doc_id] = {**document, "_id": doc_id}
        
        class Result:
            inserted_id = doc_id
        return Result()

    async def find_one(self, query):
        for doc_id, doc in self.data.items():
            match = True
            for key, value in query.items():
                if key == "_id":
                    if str(doc.get("_id")) != str(value):
                        match = False
                        break
                elif doc.get(key) != value:
                    match = False
                    break
            if match:
                return doc
        return None

    async def find(self):
        return list(self.data.values())

    async def update_one(self, query, update):
        for doc_id, doc in self.data.items():
            match = True
            for key, value in query.items():
                if doc.get(key) != value:
                    match = False
                    break
            if match:
                if "$set" in update:
                    self.data[doc_id].update(update["$set"])
                return

    async def delete_many(self, query):
        keys_to_delete = []
        for doc_id, doc in self.data.items():
            match = True
            for key, value in query.items():
                if doc.get(key) != value:
                    match = False
                    break
            if match:
                keys_to_delete.append(doc_id)
        for key in keys_to_delete:
            del self.data[key]


class MockDatabase:
    def __init__(self):
        self.collections = {}

    def __getattr__(self, name):
        if name not in self.collections:
            self.collections[name] = MockCollection()
        return self.collections[name]


mock_db = MockDatabase()
