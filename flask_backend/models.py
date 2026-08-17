from mongoengine import Document, StringField, EmailField, ReferenceField, DictField, ListField, DateTimeField
import datetime
import bcrypt

class User(Document):
    fullName = StringField(required=True)
    mobileNumber = StringField(required=True, unique=True)
    email = EmailField(required=True, unique=True)
    password = StringField(required=True)
    role = StringField(choices=('citizen', 'admin'), default='citizen')
    createdAt = DateTimeField(default=datetime.datetime.utcnow)

    def set_password(self, raw_password):
        salt = bcrypt.gensalt()
        self.password = bcrypt.hashpw(raw_password.encode('utf-8'), salt).decode('utf-8')

    def check_password(self, raw_password):
        return bcrypt.checkpw(raw_password.encode('utf-8'), self.password.encode('utf-8'))


class Application(Document):
    user = ReferenceField(User, required=True)
    serviceType = StringField(required=True)
    applicationNumber = StringField(required=True, unique=True)
    status = StringField(choices=('approved', 'rejected', 'pending'), default='approved')
    personalDetails = DictField()
    familyMembers = ListField(DictField())
    createdAt = DateTimeField(default=datetime.datetime.utcnow)
