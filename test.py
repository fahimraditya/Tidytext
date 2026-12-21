name = input("Enter your name: ")
print(f"Hello, {name}!")

def greet_user(name):
    return f"Welcome, {name}!"  
    if __name__ == "__main__":
        user_name = input("Enter your name: ")
        greeting = greet_user(user_name)
        print(greeting)
    else:
        print("This script is being imported as a module.") 
return greet_user(name)