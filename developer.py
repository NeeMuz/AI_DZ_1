class Developer:
    def __init__(self, name: str = "Бегали Герман"):
        self.name = name
        self.stack = ["Python", "AI", "Django", "FastAPI"]
        self.passion = "Писать код и учиться"

    def build(self, idea: str) -> str:
        return f"{idea} → продукт ✨"

    def greet(self) -> str:
        return f"Привет! Я {self.name}, разработчик на {', '.join(self.stack)}."


if __name__ == "__main__":
    dev = Developer()
    print(dev.greet())
    print(dev.build("AI-лендинг"))
